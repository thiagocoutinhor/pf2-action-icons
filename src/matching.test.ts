import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildActionReplacements, DEFAULT_SETTINGS, ACTION_SVGS } from './constants'

test('regex metacharacters are escaped', () => {
	const reps = buildActionReplacements({ ...DEFAULT_SETTINGS, oneActionString: '(' })
	const one = reps.find(r => r.actionText === ACTION_SVGS.one)!
	assert.ok('pf2:('.match(one.regex), 'escaped ( should still match literal')
	assert.ok(!'pf2:x'.match(one.regex), 'metachar must not act as group')
})

test('trailing space in setting is trimmed', () => {
	const reps = buildActionReplacements({ ...DEFAULT_SETTINGS, twoActionString: '2 ' })
	const two = reps.find(r => r.actionText === ACTION_SVGS.two)!
	assert.ok('pf2:2'.match(two.regex), 'trimmed value should match')
})

test('pf2:2 does not match pf2:20', () => {
	const reps = buildActionReplacements(DEFAULT_SETTINGS)
	const two = reps.find(r => r.actionText === ACTION_SVGS.two)!
	assert.ok('pf2:2'.match(two.regex))
	assert.ok(!'pf2:20'.match(two.regex))
})
