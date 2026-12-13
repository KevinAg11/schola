<script setup lang="ts">
import { computed, ref } from 'vue'
import { role as accountRole } from '@/stores/account'
import { useDemoStore } from '@/stores/demo'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const isPortal = computed(() => accountRole.value === 'student' || accountRole.value === 'guardian')
const isTeacher = computed(() => accountRole.value === 'teacher')
const newOpen = ref(false)

function openNew() {
  newOpen.value = true
}

function sendMessage() {
  newOpen.value = false
  showToast('Módulo sin conexión', 'El envío de mensajes aún no está conectado con la institución.', 'info')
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
        <BaseButton variant="outline" icon="mark_email_read" @click="showToast('Sin mensajes', 'No hay conversaciones registradas para marcar como leídas.', 'info')">
          Marcar leídos
        </BaseButton>
        <BaseButton icon="edit_square" @click="openNew">Nuevo mensaje</BaseButton>
      </template>
    </PageHeader>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <BaseCard class="overflow-hidden lg:col-span-4 xl:col-span-3" padding="none">
        <div class="border-b border-outline-variant/50 p-4">
          <div class="relative">
            <AppIcon name="search" :size="17" class="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input type="search" class="input h-9 pl-9 text-xs" placeholder="Buscar conversación..." aria-label="Buscar conversación" />
          </div>
          <div class="mt-3 flex items-center gap-1">
            <button type="button" class="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[10.5px] font-semibold text-white">
              Todos
              <span class="rounded-full bg-white/20 px-1.5 text-[9px]">0</span>
            </button>
            <button type="button" class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-semibold text-on-surface-variant hover:bg-surface-low">
              No leídos
            </button>
          </div>
        </div>
        <div class="max-h-[calc(100vh-320px)] min-h-[420px]">
          <EmptyState icon="forum" title="Sin conversaciones" description="Cuando existan mensajes registrados aparecerán aquí." />
        </div>
      </BaseCard>

      <BaseCard class="flex min-h-[520px] flex-col overflow-hidden lg:col-span-8 xl:col-span-9" padding="none">
        <EmptyState icon="mark_email_unread" title="Sin mensajes registrados" description="Esta bandeja aún no tiene conversaciones. El módulo de mensajería se conectará próximamente.">
          <BaseButton icon="edit_square" @click="openNew">Nuevo mensaje</BaseButton>
        </EmptyState>
      </BaseCard>
    </div>

    <BaseModal v-model="newOpen" title="Nuevo mensaje" description="La mensajería aún no está conectada con la institución." size="lg">
      <div class="space-y-4">
        <div>
          <label class="label">Destinatario</label>
          <select class="select" disabled>
            <option>Sin contactos registrados</option>
          </select>
        </div>
        <div>
          <label class="label">Asunto</label>
          <input class="input" placeholder="Asunto del mensaje" disabled />
        </div>
        <div>
          <label class="label">Mensaje</label>
          <textarea class="textarea" rows="5" placeholder="Escribe tu mensaje..." disabled />
        </div>
        <div class="flex items-start gap-2 rounded-xl bg-info-soft/60 p-3">
          <AppIcon name="info" :size="16" class="mt-0.5 text-info" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">El envío de mensajes estará disponible cuando la institución habilite el módulo.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="newOpen = false">Cancelar</BaseButton>
        <BaseButton icon="send" @click="sendMessage">Enviar mensaje</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
