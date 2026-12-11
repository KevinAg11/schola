<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import type { Conversation } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { conversations as seedConversations } from '@/mocks/data'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { state, showToast } = useDemoStore()

const isPortal = computed(() => state.role === 'portal')
const isTeacher = computed(() => state.role === 'teacher')

const conversations = ref<Conversation[]>(
  seedConversations.map((conversation) => ({
    ...conversation,
    messages: conversation.messages.map((message) => ({ ...message })),
  })),
)

const activeId = ref(conversations.value[0]?.id ?? '')
const search = ref('')
const tab = ref<'all' | 'unread'>('all')
const threadOpen = ref(false)
const draft = ref('')
const typing = ref(false)
const threadRef = ref<HTMLElement | null>(null)
const newOpen = ref(false)

const activeConversation = computed(() => conversations.value.find((conversation) => conversation.id === activeId.value) ?? null)
const unreadTotal = computed(() => conversations.value.reduce((sum, conversation) => sum + conversation.unread, 0))

const filteredConversations = computed(() => {
  const query = search.value.trim().toLowerCase()
  return conversations.value.filter((conversation) => {
    const matchesTab = tab.value === 'all' || conversation.unread > 0
    const matchesQuery =
      !query ||
      conversation.name.toLowerCase().includes(query) ||
      conversation.subject.toLowerCase().includes(query) ||
      conversation.preview.toLowerCase().includes(query)
    return matchesTab && matchesQuery
  })
})

function selectConversation(id: string) {
  activeId.value = id
  const conversation = conversations.value.find((item) => item.id === id)
  if (conversation) conversation.unread = 0
  threadOpen.value = true
  nextTick(scrollToBottom)
}

function scrollToBottom() {
  if (threadRef.value) threadRef.value.scrollTop = threadRef.value.scrollHeight
}

function currentTime() {
  return new Intl.DateTimeFormat('es-CO', { hour: '2-digit', minute: '2-digit' }).format(new Date())
}

function sendMessage() {
  const text = draft.value.trim()
  const conversation = activeConversation.value
  if (!text || !conversation) return

  conversation.messages.push({ id: `M-${Date.now()}`, from: 'me', text, time: currentTime() })
  conversation.preview = text
  conversation.time = 'Ahora'
  draft.value = ''
  nextTick(scrollToBottom)

  typing.value = true
  window.setTimeout(() => {
    const target = conversations.value.find((item) => item.id === conversation.id)
    if (target) {
      target.messages.push({
        id: `M-${Date.now()}-r`,
        from: 'them',
        text: 'Gracias por tu mensaje. Lo reviso y te confirmo en un momento.',
        time: currentTime(),
      })
      target.preview = 'Gracias por tu mensaje. Lo reviso y te confirmo en un momento.'
      target.time = 'Ahora'
    }
    typing.value = false
    nextTick(scrollToBottom)
  }, 1500)
}

function onComposerKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    sendMessage()
  }
}

const contacts = [
  { name: 'Laura Cifuentes', role: 'Docente de Lengua Castellana' },
  { name: 'Carlos Mendoza', role: 'Docente de Matemáticas' },
  { name: 'Paula Andrea Rojas', role: 'Acudiente de Camila Álvarez' },
  { name: 'Coordinación Académica', role: 'Equipo de coordinación' },
  { name: 'Secretaría General', role: 'Administración' },
  { name: 'Soporte Schola', role: 'Soporte técnico' },
]

const newForm = reactive({ recipient: contacts[0].name, subject: '', message: '' })

function openNew() {
  newForm.recipient = contacts[0].name
  newForm.subject = ''
  newForm.message = ''
  newOpen.value = true
}

function createConversation() {
  if (!newForm.subject.trim() || !newForm.message.trim()) {
    showToast('Datos incompletos', 'Escribe el asunto y el mensaje para continuar.', 'warning')
    return
  }

  const contact = contacts.find((item) => item.name === newForm.recipient) ?? contacts[0]
  let conversation = conversations.value.find((item) => item.name === contact.name)
  if (!conversation) {
    conversation = {
      id: `CN-${String(conversations.value.length + 1).padStart(2, '0')}`,
      name: contact.name,
      role: contact.role,
      subject: newForm.subject.trim(),
      preview: newForm.message.trim(),
      time: 'Ahora',
      unread: 0,
      messages: [],
    }
    conversations.value.unshift(conversation)
  }
  conversation.messages.push({ id: `M-${Date.now()}`, from: 'me', text: newForm.message.trim(), time: currentTime() })
  conversation.subject = newForm.subject.trim()
  conversation.preview = newForm.message.trim()
  conversation.time = 'Ahora'
  activeId.value = conversation.id
  newOpen.value = false
  threadOpen.value = true
  showToast('Mensaje enviado', `Tu mensaje a ${contact.name} se registró en la maqueta.`, 'success')
  nextTick(scrollToBottom)
}

function callAction(label: string) {
  showToast(label, 'Esta función es solo visual en la maqueta.', 'info')
}

const quickReplies = ['Gracias, quedo atento.', '¿Podemos agendar una reunión?', 'Perfecto, lo reviso hoy.']

function useQuickReply(text: string) {
  draft.value = text
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Mensajes"
      :subtitle="isPortal ? 'Comunícate con docentes y coordinación de forma directa y segura.' : isTeacher ? 'Conversa con las familias y el equipo académico de la institución.' : 'Centraliza la comunicación con docentes, familias y áreas administrativas.'"
      eyebrow="Comunicación"
    >
      <template #actions>
        <BaseButton variant="outline" icon="mark_email_read" @click="conversations.forEach((item) => (item.unread = 0)); showToast('Mensajes marcados', 'Todas las conversaciones se marcaron como leídas.', 'success')">
          Marcar leídos
        </BaseButton>
        <BaseButton icon="edit_square" @click="openNew">Nuevo mensaje</BaseButton>
      </template>
    </PageHeader>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <!-- Lista de conversaciones -->
      <BaseCard :class="threadOpen ? 'hidden lg:col-span-4 lg:block xl:col-span-3' : 'lg:col-span-4 xl:col-span-3'" padding="none" class="overflow-hidden">
        <div class="border-b border-outline-variant/50 p-4">
          <div class="relative">
            <AppIcon name="search" :size="17" class="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input v-model="search" type="search" class="input h-9 pl-9 text-xs" placeholder="Buscar conversación..." aria-label="Buscar conversación" />
          </div>
          <div class="mt-3 flex items-center gap-1">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-semibold transition"
              :class="tab === 'all' ? 'bg-primary text-white' : 'text-on-surface-variant hover:bg-surface-low'"
              @click="tab = 'all'"
            >
              Todos
              <span class="rounded-full px-1.5 text-[9px]" :class="tab === 'all' ? 'bg-white/20' : 'bg-surface-container'">{{ conversations.length }}</span>
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-semibold transition"
              :class="tab === 'unread' ? 'bg-primary text-white' : 'text-on-surface-variant hover:bg-surface-low'"
              @click="tab = 'unread'"
            >
              No leídos
              <span v-if="unreadTotal" class="rounded-full px-1.5 text-[9px]" :class="tab === 'unread' ? 'bg-white/20' : 'bg-primary-soft text-primary'">{{ unreadTotal }}</span>
            </button>
          </div>
        </div>

        <div class="max-h-[calc(100vh-320px)] min-h-[420px] overflow-y-auto">
          <button
            v-for="conversation in filteredConversations"
            :key="conversation.id"
            type="button"
            class="flex w-full items-start gap-3 border-b border-outline-variant/30 px-4 py-3 text-left transition hover:bg-surface-low/60"
            :class="conversation.id === activeId ? 'bg-primary-soft/40' : ''"
            @click="selectConversation(conversation.id)"
          >
            <div class="relative shrink-0">
              <Avatar :name="conversation.name" :size="40" />
              <span v-if="conversation.unread" class="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[8.5px] font-bold text-white">{{ conversation.unread }}</span>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-baseline justify-between gap-2">
                <p class="truncate text-[11.5px] font-semibold text-on-surface">{{ conversation.name }}</p>
                <span class="shrink-0 text-[9px] text-outline">{{ conversation.time }}</span>
              </div>
              <p class="mt-0.5 truncate text-[9.5px] text-on-surface-variant">{{ conversation.subject }}</p>
              <p class="mt-1 truncate text-[10.5px]" :class="conversation.unread ? 'font-medium text-on-surface' : 'text-on-surface-variant'">{{ conversation.preview }}</p>
            </div>
          </button>

          <EmptyState v-if="!filteredConversations.length" icon="forum" title="Sin conversaciones" description="No encontramos conversaciones con ese filtro o búsqueda." />
        </div>
      </BaseCard>

      <!-- Hilo de conversación -->
      <BaseCard :class="threadOpen ? 'lg:col-span-8 xl:col-span-9' : 'hidden lg:col-span-8 lg:block xl:col-span-9'" padding="none" class="flex min-h-[520px] flex-col overflow-hidden">
        <template v-if="activeConversation">
          <div class="flex items-center justify-between gap-3 border-b border-outline-variant/50 px-4 py-3 sm:px-5">
            <div class="flex min-w-0 items-center gap-2.5">
              <button type="button" class="flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low lg:hidden" aria-label="Volver a la lista" @click="threadOpen = false">
                <AppIcon name="arrow_back" :size="18" />
              </button>
              <Avatar :name="activeConversation.name" :size="38" status="online" />
              <div class="min-w-0">
                <p class="truncate text-[12.5px] font-semibold text-on-surface">{{ activeConversation.name }}</p>
                <p class="truncate text-[9.5px] text-on-surface-variant">{{ activeConversation.role }} · En línea</p>
              </div>
            </div>
            <div class="flex items-center gap-1">
              <BaseButton variant="ghost" size="sm" icon="call" square aria-label="Llamar" @click="callAction('Llamada de voz')" />
              <BaseButton variant="ghost" size="sm" icon="videocam" square aria-label="Videollamada" @click="callAction('Videollamada')" />
              <BaseButton variant="ghost" size="sm" icon="more_vert" square aria-label="Más opciones" @click="callAction('Opciones de la conversación')" />
            </div>
          </div>

          <div class="flex items-center gap-2 border-b border-outline-variant/40 bg-surface-low/40 px-4 py-2 sm:px-5">
            <AppIcon name="label" :size="14" class="text-outline" />
            <p class="truncate text-[10px] font-medium text-on-surface-variant">Asunto: {{ activeConversation.subject }}</p>
            <BaseBadge tone="primary" class="ml-auto hidden sm:inline-flex">Periodo 1</BaseBadge>
          </div>

          <div ref="threadRef" class="flex-1 space-y-3 overflow-y-auto bg-background/50 px-4 py-5 sm:px-5" style="max-height: 430px">
            <div class="flex justify-center">
              <span class="rounded-full bg-surface-container px-3 py-1 text-[9px] font-medium text-on-surface-variant">Hoy</span>
            </div>

            <div v-for="message in activeConversation.messages" :key="message.id" class="flex items-end gap-2" :class="message.from === 'me' ? 'justify-end' : 'justify-start'">
              <Avatar v-if="message.from === 'them'" :name="activeConversation.name" :size="26" />
              <div class="max-w-[78%] sm:max-w-[68%]">
                <div
                  class="rounded-2xl px-3.5 py-2.5 text-[11.5px] leading-5 shadow-sm"
                  :class="message.from === 'me' ? 'rounded-br-md bg-primary text-white' : 'rounded-bl-md border border-outline-variant/40 bg-white text-on-surface'"
                >
                  {{ message.text }}
                </div>
                <p class="mt-1 flex items-center gap-1 text-[8.5px] text-outline" :class="message.from === 'me' ? 'justify-end' : ''">
                  {{ message.time }}
                  <AppIcon v-if="message.from === 'me'" name="done_all" :size="12" class="text-primary" />
                </p>
              </div>
            </div>

            <div v-if="typing" class="flex items-end gap-2">
              <Avatar :name="activeConversation.name" :size="26" />
              <div class="flex items-center gap-1 rounded-2xl rounded-bl-md border border-outline-variant/40 bg-white px-3.5 py-3">
                <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-outline" style="animation-delay: 0ms" />
                <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-outline" style="animation-delay: 120ms" />
                <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-outline" style="animation-delay: 240ms" />
              </div>
            </div>
          </div>

          <div class="border-t border-outline-variant/50 bg-white p-3 sm:p-4">
            <div class="mb-2 flex flex-wrap gap-1.5">
              <button
                v-for="reply in quickReplies"
                :key="reply"
                type="button"
                class="rounded-full border border-outline-variant/60 px-2.5 py-1 text-[9.5px] text-on-surface-variant transition hover:border-primary/30 hover:bg-primary-soft/30 hover:text-primary"
                @click="useQuickReply(reply)"
              >
                {{ reply }}
              </button>
            </div>
            <div class="flex items-end gap-2">
              <button type="button" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low" aria-label="Adjuntar archivo" @click="callAction('Adjuntar archivo')">
                <AppIcon name="attach_file" :size="19" />
              </button>
              <textarea
                v-model="draft"
                rows="1"
                class="max-h-24 min-h-[38px] flex-1 resize-none rounded-2xl border border-outline-variant/70 bg-surface-low/40 px-3.5 py-2.5 text-[12px] text-on-surface outline-none transition placeholder:text-outline focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10"
                placeholder="Escribe un mensaje..."
                aria-label="Escribir mensaje"
                @keydown="onComposerKeydown"
              />
              <button
                type="button"
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-sm transition hover:bg-primary-container disabled:opacity-40"
                :disabled="!draft.trim()"
                aria-label="Enviar mensaje"
                @click="sendMessage"
              >
                <AppIcon name="send" :size="18" />
              </button>
            </div>
          </div>
        </template>

        <EmptyState v-else icon="mark_email_unread" title="Selecciona una conversación" description="Elige una conversación de la lista para ver los mensajes.">
          <BaseButton icon="edit_square" @click="openNew">Nuevo mensaje</BaseButton>
        </EmptyState>
      </BaseCard>
    </div>

    <BaseModal v-model="newOpen" title="Nuevo mensaje" description="Inicia una conversación con un miembro de la comunidad educativa." size="lg">
      <div class="space-y-4">
        <div>
          <label class="label">Destinatario</label>
          <select v-model="newForm.recipient" class="select">
            <option v-for="contact in contacts" :key="contact.name" :value="contact.name">{{ contact.name }} · {{ contact.role }}</option>
          </select>
        </div>
        <div>
          <label class="label">Asunto</label>
          <input v-model="newForm.subject" class="input" placeholder="Ej. Seguimiento académico de Camila" />
        </div>
        <div>
          <label class="label">Mensaje</label>
          <textarea v-model="newForm.message" class="textarea" rows="5" placeholder="Escribe tu mensaje..." />
        </div>
        <div class="flex items-start gap-2 rounded-xl bg-surface-low/70 p-3">
          <AppIcon name="info" :size="16" class="mt-0.5 text-primary" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">Los mensajes se guardan solo durante esta sesión de demostración.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="newOpen = false">Cancelar</BaseButton>
        <BaseButton icon="send" @click="createConversation">Enviar mensaje</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
