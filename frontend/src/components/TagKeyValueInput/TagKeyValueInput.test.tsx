import { fireEvent, render, screen } from '@testing-library/react';

import TagKeyValueInput from './TagKeyValueInput';

const TID = 'tag-key-value-input';

const startEditingFirstChip = (): HTMLElement => {
	fireEvent.doubleClick(screen.getAllByTestId(`${TID}-chip`)[0]);
	return screen.getByTestId(`${TID}-edit`);
};

describe('TagKeyValueInput — inline chip edit', () => {
	it('shows an error and stays in edit mode when Enter commits an invalid value', () => {
		const onTagsChange = jest.fn();
		render(<TagKeyValueInput tags={['env:prod']} onTagsChange={onTagsChange} />);

		const input = startEditingFirstChip();
		fireEvent.change(input, { target: { value: 'novalue' } });
		fireEvent.keyDown(input, { key: 'Enter' });

		expect(screen.getByTestId(`${TID}-error`)).toHaveTextContent(
			'key:value format',
		);
		// Still editing (input present), and no change committed.
		expect(screen.getByTestId(`${TID}-edit`)).toBeInTheDocument();
		expect(onTagsChange).not.toHaveBeenCalled();
	});

	it('shows a duplicate error when Enter commits an existing tag', () => {
		const onTagsChange = jest.fn();
		render(
			<TagKeyValueInput
				tags={['env:prod', 'team:core']}
				onTagsChange={onTagsChange}
			/>,
		);

		const input = startEditingFirstChip();
		fireEvent.change(input, { target: { value: 'team:core' } });
		fireEvent.keyDown(input, { key: 'Enter' });

		expect(screen.getByTestId(`${TID}-error`)).toHaveTextContent(
			'already exists',
		);
		expect(onTagsChange).not.toHaveBeenCalled();
	});

	it('commits a valid edit on Enter', () => {
		const onTagsChange = jest.fn();
		render(<TagKeyValueInput tags={['env:prod']} onTagsChange={onTagsChange} />);

		const input = startEditingFirstChip();
		fireEvent.change(input, { target: { value: 'env:staging' } });
		fireEvent.keyDown(input, { key: 'Enter' });

		expect(onTagsChange).toHaveBeenCalledWith(['env:staging']);
		expect(screen.queryByTestId(`${TID}-error`)).not.toBeInTheDocument();
	});

	it('reverts silently (no error) when blurring an invalid edit', () => {
		const onTagsChange = jest.fn();
		render(<TagKeyValueInput tags={['env:prod']} onTagsChange={onTagsChange} />);

		const input = startEditingFirstChip();
		fireEvent.change(input, { target: { value: 'novalue' } });
		fireEvent.blur(input);

		expect(screen.queryByTestId(`${TID}-error`)).not.toBeInTheDocument();
		expect(screen.queryByTestId(`${TID}-edit`)).not.toBeInTheDocument();
		expect(onTagsChange).not.toHaveBeenCalled();
	});
});
