export const PF2_CLASS = 'pf2-actions'
export const TRIGGER_WORD = 'pf2'

export const ACTION_STRINGS = {
	one: '⬻',
	two: '⬺',
	three: '⬽',
	reaction: '⬲',
	free: '⭓',
}

export interface Pf2ActionsSettings {
	oneActionString: string;
	twoActionString: string;
	threeActionString: string;
	freeActionString: string;
	reactionActionString: string;
}

export const DEFAULT_SETTINGS: Pf2ActionsSettings = {
	oneActionString: '1',
	twoActionString: '2',
	threeActionString: '3',
	freeActionString: '0',
	reactionActionString: 'r'
}

const escapeRegExp = (value: string) => value.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export interface ActionReplacement {
	regex: RegExp;
	actionText: string;
	label: string;
}

export function buildActionReplacements(settings: Pf2ActionsSettings): ActionReplacement[] {
	const trigger = TRIGGER_WORD
	return [
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.freeActionString) + '\\s*$', 'i'), actionText: ACTION_STRINGS.free, label: 'Free action' },
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.oneActionString) + '\\s*$', 'i'), actionText: ACTION_STRINGS.one, label: 'One action' },
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.twoActionString) + '\\s*$', 'i'), actionText: ACTION_STRINGS.two, label: 'Two actions' },
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.threeActionString) + '\\s*$', 'i'), actionText: ACTION_STRINGS.three, label: 'Three actions' },
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.reactionActionString) + '\\s*$', 'i'), actionText: ACTION_STRINGS.reaction, label: 'Reaction' },
	]
}
