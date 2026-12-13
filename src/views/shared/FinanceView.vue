<script setup lang="ts">
import { computed } from 'vue'
import { account, portalStudentName, role as accountRole } from '@/stores/account'
import { useDemoStore } from '@/stores/demo'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const isAdmin = computed(() => accountRole.value === 'admin')
const isPortal = computed(() => accountRole.value === 'student' || accountRole.value === 'guardian')
const studentLabel = computed(() => portalStudentName.value)
const accountEmail = computed(() => account.data?.datos_basicos?.dba_correo ?? '')

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="isPortal ? 'Estado de cuenta' : 'Finanzas'"
      :subtitle="isPortal ? `Consulta las pensiones, los pagos realizados y los saldos pendientes de ${studentLabel}.` : 'Supervisa la cartera, los recaudos y la facturación de la institución.'"
      :eyebrow="isPortal ? 'Información financiera' : 'Administración financiera'"
    >
      <template #actions>
        <template v-if="isPortal">
          <BaseButton variant="outline" icon="download" @click="notConnected('El extracto estará disponible cuando existan movimientos registrados.')">Descargar extracto</BaseButton>
          <BaseButton icon="payments" @click="notConnected('La pasarela de pagos aún no está conectada.')">Pagar en línea</BaseButton>
        </template>
        <template v-else>
          <BaseButton variant="outline" icon="download" @click="notConnected('La exportación financiera aún no está conectada.')">Exportar</BaseButton>
          <BaseButton icon="add_card" @click="notConnected('El registro de pagos aún no está conectado.')">Registrar pago</BaseButton>
        </template>
      </template>
    </PageHeader>

    <template v-if="isAdmin">
      <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Recaudo del mes" value="—" icon="payments" tone="success" trend="Sin registrar" trend-label="recaudo" trend-direction="neutral" />
        <StatCard label="Cartera pendiente" value="—" icon="account_balance_wallet" tone="warning" trend="Sin registrar" trend-label="cartera" trend-direction="neutral" />
        <StatCard label="Facturas emitidas" value="—" icon="receipt_long" tone="primary" trend="Sin registrar" trend-label="facturas" trend-direction="neutral" />
        <StatCard label="Tasa de recaudo" value="—" icon="trending_up" tone="secondary" trend="Sin registrar" trend-label="recaudo" trend-direction="neutral" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="xl:col-span-8" padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Recaudo vs. cartera</p>
              <p class="mt-1 text-xs text-on-surface-variant">Comparativo mensual.</p>
            </div>
            <span class="text-[10.5px] text-outline">Sin datos</span>
          </div>
          <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-12 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Sin información para graficar</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">Los recaudos aparecerán cuando existan facturas registradas.</p>
          </div>
        </BaseCard>

        <BaseCard class="xl:col-span-4" padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Métodos de pago</p>
              <p class="mt-1 text-xs text-on-surface-variant">Distribución del recaudo</p>
            </div>
            <AppIcon name="credit_card" :size="18" class="text-outline" />
          </div>
          <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-10 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Sin información registrada</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">La distribución aparecerá cuando existan pagos.</p>
          </div>
        </BaseCard>
      </div>
    </template>

    <template v-else>
      <div class="stagger grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard label="Saldo pendiente" value="—" icon="account_balance_wallet" tone="warning" trend="Sin registrar" trend-label="por pagar" trend-direction="neutral" />
        <StatCard label="Pagado en el año" value="—" icon="check_circle" tone="success" trend="Sin registrar" trend-label="pagos" trend-direction="neutral" />
        <StatCard label="Próximo vencimiento" value="—" icon="event" tone="primary" trend="Sin registrar" trend-label="vencimiento" trend-direction="neutral" />
        <StatCard label="Estado" value="—" icon="verified" tone="secondary" trend="Sin registrar" trend-label="estado" trend-direction="neutral" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="gradient-primary relative overflow-hidden text-white xl:col-span-7" padding="lg">
          <div class="hero-pattern absolute inset-0 opacity-50" />
          <div class="relative flex h-full flex-col">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[10px] uppercase tracking-[0.12em] text-white/60">Próximo pago</p>
                <p class="mt-2 text-[15px] font-semibold">Sin pagos registrados</p>
                <p class="mt-1 text-[11px] text-white/65">{{ studentLabel }}</p>
                <p v-if="accountEmail" class="mt-0.5 text-[10px] text-white/60">{{ accountEmail }}</p>
              </div>
              <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15"><AppIcon name="receipt_long" :size="22" /></div>
            </div>
            <p class="mt-6 text-[40px] font-bold leading-none tracking-[-0.04em]">—</p>
            <div class="mt-5 flex flex-wrap items-center gap-2">
              <button class="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-[12px] font-semibold text-primary transition hover:bg-white/90" @click="notConnected('La pasarela de pagos aún no está conectada.')">
                <AppIcon name="payments" :size="18" />
                Pagar en línea
              </button>
            </div>
            <div class="mt-auto grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
              <div><p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Pagado</p><p class="mt-1 text-[12px] font-semibold">—</p></div>
              <div><p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Pendiente</p><p class="mt-1 text-[12px] font-semibold">—</p></div>
              <div><p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Facturas</p><p class="mt-1 text-[12px] font-semibold">—</p></div>
            </div>
          </div>
        </BaseCard>

        <div class="space-y-5 xl:col-span-5">
          <BaseCard padding="lg">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">Resumen de cuenta</p>
                <p class="mt-1 text-xs text-on-surface-variant">Sin movimientos registrados</p>
              </div>
              <span class="text-[10.5px] text-outline">Sin datos</span>
            </div>
            <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-8 text-center">
              <p class="text-[11px] font-semibold text-on-surface">Sin información registrada</p>
              <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">Los conceptos y saldos aparecerán cuando existan facturas.</p>
            </div>
          </BaseCard>

          <BaseCard padding="lg">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">Medios de pago</p>
                <p class="mt-1 text-xs text-on-surface-variant">Paga de forma segura</p>
              </div>
              <AppIcon name="lock" :size="18" class="text-success" />
            </div>
            <div class="mt-4 grid grid-cols-3 gap-2">
              <div v-for="method in [
                { label: 'PSE', icon: 'account_balance', tone: 'bg-primary-soft text-primary' },
                { label: 'Tarjeta', icon: 'credit_card', tone: 'bg-secondary-soft text-secondary' },
                { label: 'Nequi', icon: 'smartphone', tone: 'bg-success-soft text-success' },
              ]" :key="method.label" class="flex flex-col items-center gap-2 rounded-xl border border-outline-variant/50 p-3">
                <span class="flex h-9 w-9 items-center justify-center rounded-xl" :class="method.tone"><AppIcon :name="method.icon" :size="18" /></span>
                <span class="text-[10px] font-semibold text-on-surface">{{ method.label }}</span>
              </div>
            </div>
            <p class="mt-3 flex items-center gap-1.5 text-[9.5px] text-on-surface-variant"><AppIcon name="verified_user" :size="13" class="text-success" /> La pasarela de pagos aún no está conectada.</p>
          </BaseCard>
        </div>
      </div>
    </template>

    <BaseCard class="mt-5" padding="none">
      <div class="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p class="text-[15px] font-semibold text-on-surface">{{ isAdmin ? 'Facturación y cartera' : 'Facturas y pagos' }}</p>
          <p class="mt-1 text-xs text-on-surface-variant">{{ isAdmin ? 'Consulta el estado de cada factura y registra pagos.' : 'Historial de movimientos de la cuenta.' }}</p>
        </div>
        <BaseButton variant="outline" size="sm" icon="download" @click="notConnected('La descarga de facturas aún no está conectada.')">Descargar</BaseButton>
      </div>
      <EmptyState
        icon="receipt_long"
        title="Sin facturas registradas"
        description="Cuando la institución registre cobros o pagos, aparecerán aquí."
      />
      <div class="flex items-center gap-2 border-t border-outline-variant/40 bg-surface-low/40 px-5 py-3.5 sm:px-6">
        <AppIcon name="info" :size="14" class="text-outline" />
        <p class="text-[10px] text-on-surface-variant">No hay movimientos financieros asociados a tu cuenta.</p>
      </div>
    </BaseCard>
  </div>
</template>
