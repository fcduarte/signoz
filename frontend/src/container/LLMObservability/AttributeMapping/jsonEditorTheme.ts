import { Monaco } from '@monaco-editor/react';
import { Color } from '@signozhq/design-tokens';

// Monaco theme for the test-span JSON editor. Mirrors the read-only trace span
// JSON viewer's colour config (periscope/components/JsonView): cream keys,
// robin-blue values, transparent background — so JSON reads the same way
// across the product while this editor stays editable.
export const SIGNOZ_JSON_THEME_DARK = 'signoz-dark';

export function defineSignozJsonTheme(monaco: Monaco): void {
	monaco.editor.defineTheme(SIGNOZ_JSON_THEME_DARK, {
		base: 'vs-dark',
		inherit: true,
		rules: [
			{ token: 'string.key.json', foreground: Color.BG_VANILLA_400 },
			{ token: 'string.value.json', foreground: Color.BG_ROBIN_400 },
		],
		colors: {
			'editor.background': '#00000000', // transparent
		},
		fontFamily: 'SF Mono, Geist Mono, Fira Code, monospace',
		fontSize: 12,
		fontWeight: 'normal',
		lineHeight: 18,
		letterSpacing: -0.06,
	});
}
