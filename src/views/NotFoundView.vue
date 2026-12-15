<script setup lang="ts">
import { useRouter } from 'vue-router'
import { homeFor, session } from '@/stores/session'
import { branding, resolveLogoSrc } from '@/lib/branding'
import BaseButton from '@/components/ui/BaseButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const router = useRouter()

const quickLinks = [
  { label: 'Administración', to: '/admin', icon: 'admin_panel_settings', detail: 'Gestión institucional' },
  { label: 'Docencia', to: '/docente', icon: 'co_present', detail: 'Cursos y asistencia' },
  { label: 'Portal de familias', to: '/portal', icon: 'family_restroom', detail: 'Estudiantes y acudientes' },
]

function goBack() {
  if (window.history.state?.back) router.back()
  else router.push(session.identity ? homeFor() : '/login')
}
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-10">
    <div class="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-primary-soft/60 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-40 -left-24 h-[380px] w-[380px] rounded-full bg-warning-soft/50 blur-3xl" />

    <div class="relative z-10 w-full max-w-4xl">
      <div class="mb-8 flex items-center justify-center gap-3">
        <div class="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[14px] shadow-sm" :class="resolveLogoSrc(branding.logoUrl) ? 'bg-white border border-outline-variant/40' : 'bg-primary text-white'">
          <img v-if="resolveLogoSrc(branding.logoUrl)" :src="resolveLogoSrc(branding.logoUrl)!" alt="Logo institucional" class="h-full w-full object-contain p-1" />
          <AppIcon v-else name="school" :size="24" filled />
        </div>
        <div>
          <p class="font-display text-[26px] font-semibold leading-none text-on-surface">Schola-Web</p>
          <p class="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-on-surface-variant">Sistema escolar</p>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="grid grid-cols-1 md:grid-cols-[1fr_0.85fr]">
          <div class="p-7 sm:p-9">
            <div class="inline-flex items-center gap-2 rounded-full bg-warning-soft px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-warning">
              <AppIcon name="explore_off" :size="14" />
              Página no encontrada
            </div>
            <p class="mt-5 text-[68px] font-bold leading-none tracking-[-0.06em] text-on-surface sm:text-[84px]">404</p>
            <h1 class="mt-2 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-on-surface">
              No encontramos esta página
            </h1>
            <p class="mt-2 max-w-md text-sm leading-6 text-on-surface-variant">
              Puede que el enlace haya cambiado o que la sección no exista. Vuelve al inicio y continúa desde tu sesión.
            </p>

            <div class="mt-6 flex flex-wrap items-center gap-2">
              <BaseButton icon="arrow_back" @click="goBack">Volver</BaseButton>
              <BaseButton variant="outline" icon="home" :to="session.identity ? homeFor() : '/login'">
                Ir al inicio
              </BaseButton>
              <BaseButton variant="ghost" icon="login" to="/login">Iniciar sesión</BaseButton>
            </div>

            <div class="mt-7 rounded-2xl border border-outline-variant/50 bg-surface-low/50 p-3">
              <p class="flex items-center gap-1.5 px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">
                <AppIcon name="tips_and_updates" :size="14" />
                Accesos rápidos
              </p>
              <div class="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                <RouterLink
                  v-for="link in quickLinks"
                  :key="link.to"
                  :to="link.to"
                  class="group flex items-center gap-2.5 rounded-xl bg-white/70 p-2.5 transition hover:bg-white hover:shadow-sm"
                >
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary transition group-hover:bg-primary group-hover:text-white">
                    <AppIcon :name="link.icon" :size="16" />
                  </span>
                  <span class="min-w-0">
                    <span class="block truncate text-[10.5px] font-semibold text-on-surface">{{ link.label }}</span>
                    <span class="block truncate text-[8.5px] text-on-surface-variant">{{ link.detail }}</span>
                  </span>
                </RouterLink>
              </div>
            </div>
          </div>

          <div class="gradient-primary hero-pattern relative hidden flex-col justify-between p-8 text-white md:flex">
            <div class="flex items-center justify-between">
              <span class="rounded-full bg-white/15 px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-white/85">Schola-Web</span>
              <AppIcon name="auto_awesome" :size="20" class="text-white/60" />
            </div>
            <div class="relative py-10">
              <div class="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] border border-white/15 bg-white/10 backdrop-blur">
                <AppIcon name="school" :size="48" filled />
              </div>
              <div class="mx-auto mt-5 h-2 w-36 rounded-full bg-white/20" />
              <div class="mx-auto mt-2 h-2 w-24 rounded-full bg-white/10" />
              <div class="mx-auto mt-6 grid max-w-[220px] grid-cols-3 gap-2">
                <div v-for="index in 3" :key="index" class="h-14 rounded-xl border border-white/10 bg-white/[0.07]" />
              </div>
            </div>
            <div>
              <p class="text-[13px] font-semibold leading-tight">Todo el colegio, en un solo lugar</p>
              <p class="mt-1 text-[10.5px] leading-4 text-white/60">Académico, familias y administración conectados en una experiencia simple.</p>
            </div>
          </div>
        </div>
      </div>

      <p class="mt-6 text-center text-[10px] text-on-surface-variant">
        © {{ new Date().getFullYear() }} Schola-Web · Sistema escolar
      </p>
    </div>
  </div>
</template>
