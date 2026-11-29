import { App, Setting, PluginSettingTab} from 'obsidian'
import type Pf2Actions from './main'
import { ACTION_SVGS, DEFAULT_SETTINGS, Pf2ActionsSettings } from './constants'

export type { Pf2ActionsSettings }
export { DEFAULT_SETTINGS }

export default class Pf2ActionsSettingsTab extends PluginSettingTab {
	plugin: Pf2Actions;

	constructor(app: App, plugin: Pf2Actions) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl: root} = this;
		root.empty()

		new Setting(root)
			.setHeading()
			.setName('Actions')
			.setDesc('The text used to identify each action.')

		const rows: { key: keyof Pf2ActionsSettings; glyph: string; label: string; field: keyof Pf2ActionsSettings }[] = [
			{ key: 'oneActionString', glyph: ACTION_SVGS.one, label: ' One action', field: 'oneActionString' },
			{ key: 'twoActionString', glyph: ACTION_SVGS.two, label: ' Two actions', field: 'twoActionString' },
			{ key: 'threeActionString', glyph: ACTION_SVGS.three, label: ' Three actions', field: 'threeActionString' },
			{ key: 'freeActionString', glyph: ACTION_SVGS.free, label: ' Free action', field: 'freeActionString' },
			{ key: 'reactionActionString', glyph: ACTION_SVGS.reaction, label: ' Reaction', field: 'reactionActionString' },
			{ key: 'passiveActionString', glyph: ACTION_SVGS.passive, label: ' Passive', field: 'passiveActionString' },
		]

		for (const row of rows) {
			new Setting(root)
				.setName(
					createFragment(e => {
						const glyph = e.createSpan({ cls: 'pf2-actions' })
						glyph.innerHTML = row.glyph
						e.createSpan({ text: row.label })
					})
				)
				.addText(text => text
					.setPlaceholder(DEFAULT_SETTINGS[row.field])
					.setValue(this.plugin.settings[row.field])
					.onChange(async (value) => {
						this.plugin.settings[row.field] = value || DEFAULT_SETTINGS[row.field];
						await this.plugin.saveSettings();
					})
				);
		}
	}
}
