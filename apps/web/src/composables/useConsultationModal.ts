import { useState } from '#imports'

/** Shared modal state coordinating Header/Hero/CTA triggers with ConsultationDialog. */
export function useConsultationModal() {
  const isOpen = useState<boolean>('consult-modal-open', () => false)
  const activeTab = useState<'ai' | 'wa'>('consult-modal-tab', () => 'ai')

  function open(tab: 'ai' | 'wa' = 'ai') {
    activeTab.value = tab
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
  }

  return {
    isOpen,
    activeTab,
    open,
    close,
  }
}
