"use client";

import { RichTextEditor } from "@/components/editor";
import { CalloutToolbar } from "@/components/extensions/callout/toolbar";
import { ImagePlaceholderToolbar } from "@/components/extensions/image-placeholder/toolbar";
import { MarkdownToolbar } from "@/components/extensions/markdown/toolbar";
import { TableToolbar } from "@/components/extensions/table/toolbar";
import { Button } from "@/components/ui/button";
import type { Editor, JSONContent } from "@tiptap/react";
import { FloppyDiskBackIcon, GlobeIcon } from "@phosphor-icons/react";

import { AiWritingMenu } from "./ai-menu";

export const FullEditorToolbar = ({
  editor,
  markdownFilename,
  onSave,
  onPublish,
  content,
}: {
  editor: Editor | null;
  markdownFilename: string;
  content: JSONContent;
  onSave: (content: JSONContent) => void;
  onPublish?: (content: JSONContent) => void;
}) => (
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
      <RichTextEditor.Underline />
      <RichTextEditor.Strikethrough />
      <RichTextEditor.Code />
      <RichTextEditor.ClearFormatting />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.H1 />
      <RichTextEditor.H2 />
      <RichTextEditor.H3 />
      <RichTextEditor.H4 />
      <RichTextEditor.H5 />
      <RichTextEditor.H6 />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.BulletList />
      <RichTextEditor.OrderedList />
      <RichTextEditor.Blockquote />
      <RichTextEditor.Hr />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.AlignLeft />
      <RichTextEditor.AlignCenter />
      <RichTextEditor.AlignRight />
      <RichTextEditor.AlignJustify />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Link />
      <RichTextEditor.Unlink />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Highlight />
      <RichTextEditor.Subscript />
      <RichTextEditor.Superscript />
      <RichTextEditor.CodeBlock />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.YouTubeEmbed />
      <RichTextEditor.TwitterEmbed />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <CalloutToolbar editor={editor} />
      <ImagePlaceholderToolbar editor={editor} />
      <TableToolbar editor={editor} />
      <MarkdownToolbar editor={editor} filename={markdownFilename} />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Undo />
      <RichTextEditor.Redo />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <AiWritingMenu editor={editor} />
    </RichTextEditor.ControlsGroup>
    <Button onClick={() => onSave(content)} variant="outline" className="ml-auto">
      <FloppyDiskBackIcon weight={"fill"} /> Save
    </Button>
    {onPublish && (
      <Button onClick={() => onPublish(content)}>
        <GlobeIcon weight={"fill"} /> Publish
      </Button>
    )}
  </RichTextEditor.Toolbar>
);
