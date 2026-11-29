
import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";

export const RequiredTitle = Extension.create({
  name: "requiredTitle",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        filterTransaction: (transaction) => {
          if (!transaction.docChanged) {
            return true;
          }

          const firstNode = transaction.doc.firstChild;

          // Always require an H1 as the first document node.
          return (
            firstNode?.type.name === "heading" &&
            firstNode.attrs.level === 1
          );
        },
      }),
    ];
  },
});
