import type Pf2Actions from "./main"
import {
    PluginValue,
    EditorView,
    ViewPlugin,
    ViewUpdate,
    WidgetType,
    Decoration,
    DecorationSet
} from "@codemirror/view";
import { RangeSetBuilder } from '@codemirror/state'
import { syntaxTree } from "@codemirror/language";
import { editorLivePreviewField } from "obsidian";
import { PF2_CLASS, buildActionReplacements } from "./constants";

class Pf2ActionWidget extends WidgetType {
    constructor(
        public actionText: string,
        public actionLabel: string
    ) { super() }

    eq(other: Pf2ActionWidget): boolean {
        return other.actionText === this.actionText
    }

    toDOM(view: EditorView): HTMLElement {
        const span = document.createElement('span')
        span.innerText = this.actionText
        span.classList.add(PF2_CLASS)
        span.setAttribute('aria-label', this.actionLabel)
        return span
    }
}

export function pf2ActionsLivePlugin(plugin: Pf2Actions) {
    return ViewPlugin.fromClass(
        class implements PluginValue {
            decorations: DecorationSet

            constructor(view: EditorView) {
                this.decorations = this.buildDecorations(view)
            }

            update(update: ViewUpdate): void {
                const modeChanged = update.startState.field(editorLivePreviewField) !== update.state.field(editorLivePreviewField)
                if (!update.docChanged && !update.viewportChanged && !update.selectionSet && !modeChanged) return
                this.decorations = this.buildDecorations(update.view)
            }

            private buildDecorations(view: EditorView) {
                if (!view.state.field(editorLivePreviewField)) {
                    return Decoration.none
                }

                const builder = new RangeSetBuilder<Decoration>();

                const replacements = buildActionReplacements(plugin.settings)

                for (const {from, to} of view.visibleRanges) {
                    syntaxTree(view.state).iterate({
                        from,
                        to,
                        enter: ({ node }) => {
                            if (!node.type.name.contains('inline-code')) return
                            if (node.type.name.includes('formatting')) return

                            for (const range of view.state.selection.ranges) {
                                if (range.from <= node.to+1 && range.to >= node.from-1) return
                            }

                            const original = view.state.doc.sliceString(node.from, node.to)
                            for (const replacement of replacements) {
                                if (original.match(replacement.regex)) {
                                    builder.add(
                                        node.from,
                                        node.to,
                                        Decoration.replace({
                                            widget: new Pf2ActionWidget(replacement.actionText, replacement.label),
                                            inclusive: false,
                                            block: false
                                        })
                                    )
                                    break
                                }
                            }
                        }
                    })
                }

                return builder.finish()
            }
        },
        { decorations: (v) => v.decorations }
    )
}
