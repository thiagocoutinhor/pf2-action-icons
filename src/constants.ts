export const PF2_CLASS = 'pf2-actions'
export const TRIGGER_WORD = 'pf2'

export const ACTION_SVGS = {
	one: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 -960 1020 1024" preserveAspectRatio="xMidYMid meet"><g transform="scale(1,-1)"><path d="M1022 448 510 960 263 713 528 448 263 183 510 -64ZM185 631 2 448 185 265 368 448Z" fill="currentColor"/></g></svg>',
	two: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="32 -959 1600 1022" preserveAspectRatio="xMidYMid meet"><g transform="scale(1,-1)"><path d="M1050 448 539 959 293 712 557 448 293 184 539 -63ZM215 631 32 448 215 265 398 448ZM1632 456 1184 904 967 688 1199 456 967 224 1184 7Z" fill="currentColor"/></g></svg>',
	three: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="45 -960 2118 1024" preserveAspectRatio="xMidYMid meet"><g transform="scale(1,-1)"><path d="M1065 448 553 960 306 713 571 448 306 183 553 -64ZM2163 458 1803 818 1628 644 1815 458 1628 271 1803 97ZM228 631 45 448 228 265 411 448ZM1655 456 1206 905 988 688 1221 456 988 223 1206 6Z" fill="currentColor"/></g></svg>',
	reaction: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 -861.7586206896551 1024.5238095238096 827.7586206896551" preserveAspectRatio="xMidYMid meet"><g transform="scale(1,-1)"><path d="M1053 583Q1030 654 971 711Q911 768 827 805Q744 842 643 855Q542 869 436 854Q361 843 296 819Q231 795 180 761Q129 727 93 684Q57 642 40 595Q61 621 90 643Q119 666 154 684Q190 702 231 715Q273 728 319 735Q404 747 485 736Q566 725 633 696Q701 666 749 620Q797 574 815 517Q833 459 817 404Q800 349 756 304Q713 258 645 225Q578 193 493 181Q465 177 437 176Q410 174 383 175Q446 161 514 158Q583 155 652 165Q758 180 842 221Q926 261 980 318Q1034 374 1055 443Q1075 511 1053 583ZM192 137 681 34 572 183 628 398 192 137Z" fill="currentColor"/></g></svg>',
	free: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 -960 1024 1024" preserveAspectRatio="xMidYMid meet"><g transform="scale(1,-1)"><path d="M532 960 16 442 525 -64 1040 451 532 960ZM204 464 313 573 422 464 313 355 204 464ZM515 84 402 197 653 448 408 694 532 818 891 459Z" fill="currentColor"/></g></svg>',
	passive: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" preserveAspectRatio="xMidYMid meet"><path d="M512 1024 L1024 512 L512 0 L0 512 Z M512 896 L896 512 L512 128 L128 512 Z" fill="currentColor" fill-rule="evenodd"/></svg>',
}

export interface Pf2ActionsSettings {
	oneActionString: string;
	twoActionString: string;
	threeActionString: string;
	freeActionString: string;
	passiveActionString: string;
	reactionActionString: string;
}

export const DEFAULT_SETTINGS: Pf2ActionsSettings = {
	oneActionString: '1',
	twoActionString: '2',
	threeActionString: '3',
	freeActionString: '0',
	passiveActionString: 'p',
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
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.freeActionString) + '\\s*$', 'i'), actionText: ACTION_SVGS.free, label: 'Free action' },
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.passiveActionString) + '\\s*$', 'i'), actionText: ACTION_SVGS.passive, label: 'Passive' },
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.oneActionString) + '\\s*$', 'i'), actionText: ACTION_SVGS.one, label: 'One action' },
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.twoActionString) + '\\s*$', 'i'), actionText: ACTION_SVGS.two, label: 'Two actions' },
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.threeActionString) + '\\s*$', 'i'), actionText: ACTION_SVGS.three, label: 'Three actions' },
		{ regex: new RegExp('^\\s*' + trigger + ':\\s*' + escapeRegExp(settings.reactionActionString) + '\\s*$', 'i'), actionText: ACTION_SVGS.reaction, label: 'Reaction' },
	]
}
