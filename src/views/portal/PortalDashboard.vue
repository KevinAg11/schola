<script setup lang="ts">
import { computed } from 'vue'
import { account, displayName, email as accountEmail, portalStudentName, role as accountRole, roleLabel } from '@/stores/account'
import { formatDateLong } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const greetingName = computed(() => displayName.value)
const studentLabel = computed(() => portalStudentName.value)
const heroDocument = computed(() =>
  accountRole.value === 'student'
    ? account.data?.persona?.per_identificacion ?? ''
    : account.family.find((member) => member.relacion === 'estudiante')?.documento ?? '',
)
const heroEmail = computed(() => accountEmail.value)

const quickLinks = [
  { label: 'Notas', icon: 'grade', to: '/portal/calificaciones', tone: 'bg-primary-soft text-primary' },
  { label: 'Tareas', icon: 'assignment', to: '/portal/tareas', tone: 'bg-warning-soft text-warning' },
  { label: 'Boletín', icon: 'description', to: '/portal/boletines', tone: 'bg-success-soft text-success' },
  { label: 'Pagos', icon: 'payments', to: '/portal/finanzas', tone: 'bg-secondary-soft text-secondary' },
]
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="`Hola, ${greetingName}`"
      :subtitle="`Este es el resumen de ${studentLabel}. Solo verás la información que la institución tenga registrada.`"
      :eyebrow="formatDateLong(new Date())"
    >
      <template #actions>
        <BaseButton variant="outline" icon="mail" to="/portal/mensajes">Escribir al colegio</BaseButton>
        <BaseButton icon="description" to="/portal/boletines">Ver boletín</BaseButton>
      </template>
    </PageHeader>

    <div class="mb-5 flex flex-col gap-3 rounded-2xl border border-success/20 bg-gradient-to-r from-success-soft/70 via-surface to-primary-soft/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div class="flex items-start gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-success shadow-sm">
          <AppIcon name="verified_user" :size="20" />
        </div>
        <div>
          <p class="text-[12px] font-semibold text-on-surface">Sesión verificada</p>
          <p class="mt-0.5 text-[11.5px] leading-5 text-on-surface-variant">
            Ingresaste como {{ roleLabel }}. Tus datos personales y familiares provienen de los registros de la institución.
          </p>
        </div>
      </div>
      <BaseButton variant="outline" size="sm" icon="person" to="/portal/perfil">Ver mi perfil</BaseButton>
    </div>

    <div class="grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="gradient-primary relative overflow-hidden text-white xl:col-span-8" padding="lg">
        <div class="hero-pattern absolute inset-0 opacity-50" />
        <div class="relative">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex items-center gap-3">
              <Avatar :name="studentLabel" :size="56" ring />
              <div>
                <p class="text-[10px] uppercase tracking-[0.12em] text-white/60">{{ roleLabel }}</p>
                <p class="mt-1 text-[18px] font-semibold leading-tight">{{ studentLabel }}</p>
                <p class="mt-1 text-[11px] text-white/70">
                  {{ heroDocument ? `Documento ${heroDocument}` : 'Documento sin registrar' }}
                </p>
                <p v-if="heroEmail" class="mt-0.5 text-[10px] text-white/60">{{ heroEmail }}</p>
              </div>
            </div>
            <div class="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
              <div>
                <p class="text-[9px] uppercase tracking-[0.1em] text-white/60">Promedio general</p>
                <p class="mt-1 text-[32px] font-bold leading-none">—</p>
                <p class="text-[9px] text-white/60">Sin registrar</p>
              </div>
              <span class="rounded-full bg-white/15 px-2 py-1 text-[9px] font-semibold text-white/70">Pendiente</span>
            </div>
          </div>

          <div class="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-4 sm:grid-cols-4">
            <div>
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Asistencia</p>
              <p class="mt-1 text-[15px] font-semibold">—</p>
            </div>
            <div>
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Puesto en el curso</p>
              <p class="mt-1 text-[15px] font-semibold">—</p>
            </div>
            <div>
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Asignaturas</p>
              <p class="mt-1 text-[15px] font-semibold">—</p>
            </div>
            <div>
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Mejor área</p>
              <p class="mt-1 truncate text-[15px] font-semibold">—</p>
            </div>
          </div>
        </div>
      </BaseCard>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Estado de cuenta</p>
              <p class="mt-1 text-xs text-on-surface-variant">Pagos y pensiones</p>
            </div>
            <BaseBadge tone="neutral" dot>Sin datos</BaseBadge>
          </div>
          <p class="mt-4 text-[28px] font-bold leading-none tracking-[-0.03em] text-on-surface">—</p>
          <p class="mt-1 text-[10.5px] text-on-surface-variant">No hay cobros registrados para tu cuenta.</p>
          <div class="mt-4 flex items-center gap-2">
            <BaseButton to="/portal/finanzas" icon="payments" size="sm" class="flex-1">Ver finanzas</BaseButton>
            <BaseButton variant="outline" icon="receipt_long" size="sm" to="/portal/finanzas">Extracto</BaseButton>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Mensajes</p>
              <p class="mt-1 text-xs text-on-surface-variant">Sin mensajes nuevos</p>
            </div>
            <BaseButton variant="ghost" size="sm" icon="mail" square aria-label="Ver mensajes" to="/portal/mensajes" />
          </div>
          <div class="mt-3 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-6 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Bandeja vacía</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">Las conversaciones con el colegio aparecerán aquí.</p>
          </div>
        </BaseCard>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
      <RouterLink v-for="link in quickLinks" :key="link.label" :to="link.to" class="group">
        <BaseCard padding="sm" hover class="h-full">
          <span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="link.tone">
            <AppIcon :name="link.icon" :size="19" />
          </span>
          <p class="mt-3 text-[11.5px] font-semibold text-on-surface group-hover:text-primary">{{ link.label }}</p>
          <p class="mt-0.5 flex items-center gap-1 text-[9px] text-on-surface-variant">Ir ahora <AppIcon name="arrow_forward" :size="11" /></p>
        </BaseCard>
      </RouterLink>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-7" padding="none">
        <div class="flex items-start justify-between gap-3 p-5 sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Tareas pendientes</p>
            <p class="mt-1 text-xs text-on-surface-variant">Actividades asignadas por los docentes.</p>
          </div>
          <BaseButton variant="ghost" size="sm" to="/portal/tareas" trailing-icon="arrow_forward">Ver todas</BaseButton>
        </div>
        <EmptyState
          icon="assignment"
          title="Sin tareas registradas"
          description="Cuando los docentes asignen actividades, aparecerán aquí."
        />
      </BaseCard>

      <BaseCard class="xl:col-span-5" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Horario de hoy</p>
            <p class="mt-1 text-xs capitalize text-on-surface-variant">{{ formatDateLong(new Date()) }}</p>
          </div>
          <BaseButton variant="ghost" size="sm" icon="calendar_month" square aria-label="Ver calendario" to="/portal/calendario" />
        </div>
        <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-8 text-center">
          <p class="text-[11px] font-semibold text-on-surface">Sin horario registrado</p>
          <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">El horario de clases se mostrará cuando esté disponible.</p>
        </div>
      </BaseCard>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-7" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Notas destacadas</p>
            <p class="mt-1 text-xs text-on-surface-variant">Resultados académicos registrados.</p>
          </div>
          <BaseButton variant="ghost" size="sm" to="/portal/calificaciones" trailing-icon="arrow_forward">Ver notas</BaseButton>
        </div>
        <div class="mt-4">
          <EmptyState
            icon="grade"
            title="Sin calificaciones registradas"
            description="Los resultados del periodo se mostrarán cuando la institución los publique."
          />
        </div>
      </BaseCard>

      <BaseCard class="xl:col-span-5" padding="none">
        <div class="flex items-start justify-between gap-3 p-5 sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Próximos eventos</p>
            <p class="mt-1 text-xs text-on-surface-variant">Agenda para familias</p>
          </div>
          <BaseButton variant="ghost" size="sm" icon="calendar_month" square aria-label="Ver calendario" to="/portal/calendario" />
        </div>
        <EmptyState
          icon="event_busy"
          title="Sin eventos registrados"
          description="Las fechas y actividades del colegio aparecerán aquí."
        />
      </BaseCard>
    </div>
  </div>
</template>
