/*
 * inspired and adapted from https://github.com/javalent/dice-roller
*/

import { MarkdownPostProcessorContext, MarkdownRenderChild, Plugin } from 'obsidian';
import { pf2ActionsLivePlugin } from './live-preview'
import Pf2ActionsSettingsTab from './settings';
import { Extension } from '@codemirror/state';
import { PF2_CLASS, DEFAULT_SETTINGS, Pf2ActionsSettings, buildActionReplacements } from './constants';

export default class Pf2Actions extends Plugin {
	settings: Pf2ActionsSettings;
	private editorExtensions: Extension[] = []
	private saveTimer: number | null = null

	actionReplacements() {
		return buildActionReplacements(this.settings)
	}

	async onload() {
		await this.loadSettings()

		this.addSettingTab(new Pf2ActionsSettingsTab(this.app, this))

		this.registerMarkdownPostProcessor(this.markdownPostProcessor.bind(this))

		this.registerEditorExtension(this.editorExtensions)
		this.updateExtensions()
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData())
	}

	updateExtensions() {
		this.editorExtensions.length = 0
		this.editorExtensions.push(pf2ActionsLivePlugin(this))
		this.app.workspace.updateOptions()
	}

	async saveSettings() {
		if (this.saveTimer !== null) window.clearTimeout(this.saveTimer)
		this.saveTimer = window.setTimeout(() => {
			this.saveTimer = null
			void this.saveData(this.settings)
			this.updateExtensions()
		}, 500)
	}

	onunload() {
		if (this.saveTimer === null) return
		window.clearTimeout(this.saveTimer)
		void this.saveData(this.settings)
	}

	async markdownPostProcessor(element: HTMLElement, context: MarkdownPostProcessorContext): Promise<any> {
		let codes = element.querySelectorAll('code');

		if (!codes.length) {
			return
		}

		const replacements = this.actionReplacements()

		codes.forEach(codeBlock => {
			if (codeBlock.closest('pre')) return
			for (const replacement of replacements) {
				if (codeBlock.innerText.match(replacement.regex)) {
					context.addChild(new ActionMarkdownRenderChild(codeBlock, replacement.actionText, replacement.label))
					break
				}
			}
		})
	}
}

class ActionMarkdownRenderChild extends MarkdownRenderChild {

	constructor(
		element: HTMLElement,
		private actionText: string,
		private actionLabel: string
	) {
		super(element)
	}

	onload(): void {
		const action = this.containerEl.createSpan({ cls: PF2_CLASS, attr: { 'aria-label': this.actionLabel } })
		action.innerHTML = this.actionText
		this.containerEl.replaceWith(action)
	}
}
