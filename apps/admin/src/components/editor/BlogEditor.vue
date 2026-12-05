<script setup lang="ts">
import { ref, watch } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
  Unlink,
} from 'lucide-vue-next'

interface Props {
  initialContent?: string
  modelValue?: string
}

const props = withDefaults(defineProps<Props>(), {
  initialContent: undefined,
  modelValue: undefined,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const initialHtml = props.modelValue ?? props.initialContent ?? ''
const contentHtml = ref(initialHtml)

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      link: false,
    }),
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        class: 'text-primary underline cursor-pointer',
      },
    }),
    Image.configure({
      HTMLAttributes: {
        class: 'rounded-lg max-w-full my-4',
      },
    }),
  ],
  content: initialHtml,
  onUpdate: ({ editor: instance }) => {
    const html = instance.getHTML()
    contentHtml.value = html
    emit('update:modelValue', html)
  },
  editorProps: {
    attributes: {
      class: 'prose prose-sm dark:prose-invert max-w-none focus:outline-none min-h-[300px] p-4',
    },
  },
})

watch(
  () => props.modelValue ?? props.initialContent ?? '',
  (nextContent) => {
    const instance = editor.value
    if (!instance) return
    if (nextContent !== instance.getHTML() && !instance.isFocused) {
      instance.commands.setContent(nextContent, { emitUpdate: false })
      contentHtml.value = nextContent
    }
  },
)

function addImage() {
  const instance = editor.value
  if (!instance) return
  const url = window.prompt('URL Gambar:')
  if (url) {
    instance.chain().focus().setImage({ src: url }).run()
  }
}

function setLink() {
  const instance = editor.value
  if (!instance) return
  const previousUrl = instance.getAttributes('link').href as string | undefined
  const url = window.prompt('URL Tautan:', previousUrl)

  if (url === null) {
    return
  }

  if (url === '') {
    instance.chain().focus().extendMarkRange('link').unsetLink().run()
    return
  }

  instance.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
}
</script>

<template>
  <div class="border border-border rounded-lg bg-background">
    <ClientOnly>
      <div
        v-if="editor"
        class="flex flex-wrap items-center gap-1 border-b border-border p-2 bg-muted/30 rounded-t-lg"
      >
        <button
          type="button"
          :disabled="!editor.can().chain().focus().toggleBold().run()"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('bold') ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Bold"
          aria-label="Bold"
          @click="editor.chain().focus().toggleBold().run()"
        >
          <Bold :size="16" />
        </button>

        <button
          type="button"
          :disabled="!editor.can().chain().focus().toggleItalic().run()"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('italic') ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Italic"
          aria-label="Italic"
          @click="editor.chain().focus().toggleItalic().run()"
        >
          <Italic :size="16" />
        </button>

        <button
          type="button"
          :disabled="!editor.can().chain().focus().toggleStrike().run()"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('strike') ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Strikethrough"
          aria-label="Strikethrough"
          @click="editor.chain().focus().toggleStrike().run()"
        >
          <Strikethrough :size="16" />
        </button>

        <button
          type="button"
          :disabled="!editor.can().chain().focus().toggleCode().run()"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('code') ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Code"
          aria-label="Code"
          @click="editor.chain().focus().toggleCode().run()"
        >
          <Code :size="16" />
        </button>

        <div class="w-px h-6 bg-border mx-1" />

        <button
          type="button"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('heading', { level: 1 }) ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Heading 1"
          aria-label="Heading 1"
          @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
        >
          <Heading1 :size="16" />
        </button>

        <button
          type="button"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('heading', { level: 2 }) ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Heading 2"
          aria-label="Heading 2"
          @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
        >
          <Heading2 :size="16" />
        </button>

        <button
          type="button"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('heading', { level: 3 }) ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Heading 3"
          aria-label="Heading 3"
          @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
        >
          <Heading3 :size="16" />
        </button>

        <div class="w-px h-6 bg-border mx-1" />

        <button
          type="button"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('bulletList') ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Bullet List"
          aria-label="Bullet List"
          @click="editor.chain().focus().toggleBulletList().run()"
        >
          <List :size="16" />
        </button>

        <button
          type="button"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('orderedList') ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Ordered List"
          aria-label="Ordered List"
          @click="editor.chain().focus().toggleOrderedList().run()"
        >
          <ListOrdered :size="16" />
        </button>

        <button
          type="button"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('blockquote') ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Blockquote"
          aria-label="Blockquote"
          @click="editor.chain().focus().toggleBlockquote().run()"
        >
          <Quote :size="16" />
        </button>

        <div class="w-px h-6 bg-border mx-1" />

        <button
          type="button"
          :class="[
            'min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            editor.isActive('link') ? 'bg-muted text-primary' : 'text-muted-foreground',
          ]"
          title="Add Link"
          aria-label="Add Link"
          @click="setLink"
        >
          <LinkIcon :size="16" />
        </button>

        <button
          type="button"
          :disabled="!editor.isActive('link')"
          class="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted text-muted-foreground disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          title="Remove Link"
          aria-label="Remove Link"
          @click="editor.chain().focus().unsetLink().run()"
        >
          <Unlink :size="16" />
        </button>

        <button
          type="button"
          class="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded hover:bg-muted text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          title="Add Image"
          aria-label="Add Image"
          @click="addImage"
        >
          <ImageIcon :size="16" />
        </button>
      </div>

      <EditorContent v-if="editor" :editor="editor" />

      <template #fallback>
        <div class="min-h-[348px] p-4 text-sm text-muted-foreground">
          Memuat editor...
        </div>
      </template>
    </ClientOnly>

    <input type="hidden" name="body_html" :value="contentHtml" />
    <input type="hidden" name="body_md" value="" />
  </div>
</template>
