<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Invoice } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { courses, financeTrend, invoices as seedInvoices } from '@/mocks/data'
import { formatCOP, formatDateNumeric } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import DonutChart from '@/components/ui/DonutChart.vue'
import BarChart from '@/components/ui/BarChart.vue'
import Avatar from '@/components/ui/Avatar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'

const { state, showToast } = useDemoStore()

const isAdmin = computed(() => state.role === 'admin')
const isPortal = computed(() => state.role === 'portal')

const invoices = ref<Invoice[]>(seedInvoices.map((invoice) => ({ ...invoice })))
const search = ref('')
const statusFilter = ref<'Todos' | Invoice['status']>('Todos')
const statuses: Array<'Todos' | Invoice['status']> = ['Todos', 'Pagada', 'Pendiente', 'Vencida']

function compactCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

function statusTone(status: Invoice['status']): 'success' | 'warning' | 'error' {
  return status === 'Pagada' ? 'success' : status === 'Pendiente' ? 'warning' : 'error'
}

const adminInvoices = computed(() => {
  const query = search.value.trim().toLowerCase()
  return invoices.value.filter((invoice) => {
    const matchesStatus = statusFilter.value === 'Todos' || invoice.status === statusFilter.value
    const matchesQuery =
      !query ||
      invoice.student.toLowerCase().includes(query) ||
      invoice.concept.toLowerCase().includes(query) ||
      invoice.id.toLowerCase().includes(query)
    return matchesStatus && matchesQuery
  })
})

const paidTotal = computed(() => invoices.value.filter((invoice) => invoice.status === 'Pagada').reduce((sum, invoice) => sum + invoice.amount, 0))
const pendingTotal = computed(() => invoices.value.filter((invoice) => invoice.status === 'Pendiente').reduce((sum, invoice) => sum + invoice.amount, 0))
const overdueTotal = computed(() => invoices.value.filter((invoice) => invoice.status === 'Vencida').reduce((sum, invoice) => sum + invoice.amount, 0))
const receivableTotal = computed(() => pendingTotal.value + overdueTotal.value)
const collectionRate = computed(() => Math.round((paidTotal.value / (paidTotal.value + receivableTotal.value || 1)) * 100))

const methodTotals = computed(() => {
  const totals = { PSE: 0, Tarjeta: 0, Efectivo: 0 }
  invoices.value
    .filter((invoice) => invoice.status === 'Pagada')
    .forEach((invoice) => {
      const method = invoice.method === 'Tarjeta' || invoice.method === 'Efectivo' ? invoice.method : 'PSE'
      totals[method] += invoice.amount
    })
  return [totals.PSE, totals.Tarjeta, totals.Efectivo]
})

const courseDebt = computed(() =>
  courses.slice(0, 5).map((course) => {
    const debt = invoices.value
      .filter((invoice) => invoice.grade === `${course.grade}${course.section}` && invoice.status !== 'Pagada')
      .reduce((sum, invoice) => sum + invoice.amount, 0)
    return { course: `${course.grade}${course.section}`, debt, students: course.students }
  }),
)

/* ---------------- Portal ---------------- */
const myInvoices = computed(() => invoices.value.filter((invoice) => invoice.student.includes('Camila')))
const myPaid = computed(() => myInvoices.value.filter((invoice) => invoice.status === 'Pagada').reduce((sum, invoice) => sum + invoice.amount, 0))
const myPending = computed(() => myInvoices.value.filter((invoice) => invoice.status !== 'Pagada'))
const myBalance = computed(() => myPending.value.reduce((sum, invoice) => sum + invoice.amount, 0))
const nextInvoice = computed(() => [...myPending.value].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0] ?? null)

/* ---------------- Pago ---------------- */
const paymentOpen = ref(false)
const paymentForm = reactive({ invoiceId: '', method: 'PSE' })

const payableInvoices = computed(() =>
  (isAdmin.value ? invoices.value : myInvoices.value).filter((invoice) => invoice.status !== 'Pagada'),
)

function openPayment(invoice?: Invoice) {
  const target = invoice ?? payableInvoices.value[0]
  if (!target) {
    showToast('Sin facturas pendientes', 'Todas las facturas están al día en la maqueta.', 'success')
    return
  }
  paymentForm.invoiceId = target.id
  paymentForm.method = 'PSE'
  paymentOpen.value = true
}

function confirmPayment() {
  const invoice = invoices.value.find((item) => item.id === paymentForm.invoiceId)
  if (!invoice) return
  invoice.status = 'Pagada'
  invoice.method = paymentForm.method
  paymentOpen.value = false
  showToast('Pago registrado', `${invoice.concept} · ${formatCOP(invoice.amount)} pagado con ${paymentForm.method}.`, 'success')
}

function sendReminder(invoice: Invoice) {
  showToast('Recordatorio enviado', `Se notificó al acudiente de ${invoice.student} sobre ${invoice.concept}.`, 'info')
}

function downloadReceipt(invoice: Invoice) {
  showToast('Comprobante simulado', `El comprobante de ${invoice.concept} se descargaría en la versión final.`, 'info')
}

function exportFinance() {
  showToast('Reporte financiero', 'La exportación a Excel estará disponible en la versión final.', 'info')
}

const financeMethods = [
  { label: 'PSE', value: 68, color: '#3755c3' },
  { label: 'Tarjeta', value: 21, color: '#5b598c' },
  { label: 'Efectivo', value: 11, color: '#00563a' },
]
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="isPortal ? 'Estado de cuenta' : 'Finanzas'"
      :subtitle="isPortal ? 'Consulta las pensiones, los pagos realizados y los saldos pendientes de Camila.' : 'Supervisa la cartera, los recaudos y la facturación de la institución.'"
      :eyebrow="isPortal ? 'Familia Rojas · 10°A' : 'Administración financiera'"
    >
      <template #actions>
        <template v-if="isPortal">
          <BaseButton variant="outline" icon="download" @click="showToast('Extracto descargado', 'El extracto se descargaría en PDF en la versión final.', 'info')">Descargar extracto</BaseButton>
          <BaseButton icon="payments" @click="openPayment()">Pagar en línea</BaseButton>
        </template>
        <template v-else>
          <BaseButton variant="outline" icon="download" @click="exportFinance">Exportar</BaseButton>
          <BaseButton icon="add_card" @click="openPayment()">Registrar pago</BaseButton>
        </template>
      </template>
    </PageHeader>

    <!-- ================= ADMIN ================= -->
    <template v-if="isAdmin">
      <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Recaudo del mes" :value="compactCOP(paidTotal)" icon="payments" tone="success" trend="+12.4%" trend-label="vs. febrero" />
        <StatCard label="Cartera pendiente" :value="compactCOP(receivableTotal)" icon="account_balance_wallet" tone="warning" trend="2 vencidas" trend-label="requieren gestión" trend-direction="neutral" />
        <StatCard label="Facturas emitidas" :value="String(invoices.length)" icon="receipt_long" tone="primary" trend="87%" trend-label="recaudadas" />
        <StatCard label="Tasa de recaudo" :value="`${collectionRate}%`" icon="trending_up" tone="secondary" trend="+3.1%" trend-label="en el periodo" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="xl:col-span-8" padding="lg">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Recaudo vs. cartera</p>
              <p class="mt-1 text-xs text-on-surface-variant">Comparativo mensual en millones de pesos.</p>
            </div>
            <BaseBadge tone="success" icon="trending_up">+12.4%</BaseBadge>
          </div>
          <div class="mt-4 flex flex-wrap items-end gap-4">
            <div>
              <p class="text-[10px] uppercase tracking-[0.08em] text-outline">Recaudado en el año</p>
              <p class="mt-1 text-[26px] font-bold leading-none text-on-surface">{{ formatCOP(666000000) }}</p>
            </div>
            <div class="rounded-xl bg-warning-soft/50 px-3 py-2">
              <p class="text-[9px] uppercase tracking-[0.06em] text-warning">Pendiente</p>
              <p class="mt-0.5 text-[13px] font-bold text-warning">{{ formatCOP(receivableTotal) }}</p>
            </div>
          </div>
          <div class="mt-2">
            <BarChart
              :categories="financeTrend.categories"
              :series="[
                { name: 'Recaudado', data: financeTrend.collected },
                { name: 'Pendiente', data: financeTrend.pending },
              ]"
              :colors="['#00563a', '#c7c3fe']"
              :height="248"
              stacked
              show-legend
              :formatter="(value: number) => `$${value}M`"
            />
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
          <DonutChart :series="methodTotals" :labels="['PSE', 'Tarjeta', 'Efectivo']" :colors="['#3755c3', '#5b598c', '#00563a']" :height="200" :total="compactCOP(paidTotal)" total-label="Recaudo" />
          <div class="mt-1 space-y-2">
            <div v-for="(method, index) in financeMethods" :key="method.label" class="flex items-center justify-between gap-2">
              <span class="flex items-center gap-1.5 text-[10.5px] text-on-surface-variant"><span class="h-2 w-2 rounded-full" :style="{ background: ['#3755c3', '#5b598c', '#00563a'][index] }" />{{ method.label }}</span>
              <span class="text-[10.5px] font-semibold text-on-surface">{{ method.value }}%</span>
            </div>
          </div>
          <div class="mt-4 flex items-center justify-between rounded-xl bg-success-soft/50 px-3 py-2.5">
            <span class="text-[10px] text-on-surface-variant">Pagos confirmados hoy</span>
            <span class="text-[11px] font-bold text-success">12</span>
          </div>
        </BaseCard>
      </div>

      <BaseCard class="mt-5" padding="none">
        <div class="border-b border-outline-variant/50 p-4 sm:p-5">
          <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Facturación y cartera</p>
              <p class="mt-1 text-xs text-on-surface-variant">Consulta el estado de cada factura y registra pagos.</p>
            </div>
            <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div class="relative min-w-0 sm:w-64">
                <AppIcon name="search" :size="17" class="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                <input v-model="search" type="search" class="input h-9 pl-9 text-xs" placeholder="Buscar factura o estudiante..." />
              </div>
              <select v-model="statusFilter" class="select h-9 text-xs sm:w-36">
                <option v-for="status in statuses" :key="status" :value="status">{{ status === 'Todos' ? 'Todos los estados' : status }}</option>
              </select>
            </div>
          </div>
        </div>

        <div v-if="adminInvoices.length" class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Factura</th>
                <th>Estudiante</th>
                <th>Concepto</th>
                <th>Valor</th>
                <th>Vencimiento</th>
                <th>Estado</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="invoice in adminInvoices" :key="invoice.id">
                <td class="text-[11px] font-medium text-on-surface">{{ invoice.id }}</td>
                <td>
                  <div class="flex items-center gap-2">
                    <Avatar :name="invoice.student" :size="30" />
                    <div class="min-w-0">
                      <p class="truncate text-[11.5px] font-semibold text-on-surface">{{ invoice.student }}</p>
                      <p class="text-[9.5px] text-on-surface-variant">{{ invoice.grade }}</p>
                    </div>
                  </div>
                </td>
                <td class="text-[11.5px] text-on-surface-variant">{{ invoice.concept }}</td>
                <td class="text-[11.5px] font-semibold text-on-surface">{{ formatCOP(invoice.amount) }}</td>
                <td class="text-[11px] text-on-surface-variant">{{ formatDateNumeric(invoice.dueDate) }}</td>
                <td>
                  <BaseBadge :tone="statusTone(invoice.status)" dot>{{ invoice.status }}</BaseBadge>
                  <p v-if="invoice.method" class="mt-1 text-[9px] text-on-surface-variant">{{ invoice.method }}</p>
                </td>
                <td>
                  <div class="flex items-center justify-end gap-1">
                    <BaseButton v-if="invoice.status !== 'Pagada'" variant="ghost" size="sm" icon="payments" square aria-label="Registrar pago" @click="openPayment(invoice)" />
                    <BaseButton v-else variant="ghost" size="sm" icon="receipt" square aria-label="Ver comprobante" @click="downloadReceipt(invoice)" />
                    <BaseButton v-if="invoice.status !== 'Pagada'" variant="ghost" size="sm" icon="notifications" square aria-label="Enviar recordatorio" @click="sendReminder(invoice)" />
                    <BaseButton variant="ghost" size="sm" icon="more_vert" square aria-label="Más opciones" @click="showToast('Opciones de factura', `Acciones para ${invoice.id}.`, 'info')" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <EmptyState v-else icon="receipt_long" title="Sin facturas" description="No hay facturas que coincidan con el filtro o la búsqueda." />

        <div class="flex flex-col gap-2 border-t border-outline-variant/40 bg-surface-low/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p class="text-[10px] text-on-surface-variant">Mostrando {{ adminInvoices.length }} de {{ invoices.length }} facturas</p>
          <div class="flex items-center gap-2">
            <BaseBadge tone="success">Pagadas {{ compactCOP(paidTotal) }}</BaseBadge>
            <BaseBadge tone="warning">Pendientes {{ compactCOP(receivableTotal) }}</BaseBadge>
          </div>
        </div>
      </BaseCard>

      <div class="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Cartera por curso</p>
              <p class="mt-1 text-xs text-on-surface-variant">Saldos pendientes de los grupos con mayor cartera.</p>
            </div>
            <BaseButton variant="ghost" size="sm" icon="arrow_forward" square aria-label="Ver cartera" @click="statusFilter = 'Vencida'" />
          </div>
          <div class="mt-4 space-y-3">
            <div v-for="item in courseDebt" :key="item.course">
              <div class="flex items-center justify-between gap-2 text-[11px]">
                <span class="font-semibold text-on-surface">{{ item.course }} <span class="font-normal text-on-surface-variant">· {{ item.students }} estudiantes</span></span>
                <span class="font-semibold" :class="item.debt > 0 ? 'text-warning' : 'text-success'">{{ item.debt > 0 ? formatCOP(item.debt) : 'Al día' }}</span>
              </div>
              <ProgressBar :value="Math.min(100, (item.debt / 2500000) * 100)" :tone="item.debt > 1200000 ? 'warning' : 'success'" class="mt-1.5" />
            </div>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Resumen del periodo</p>
              <p class="mt-1 text-xs text-on-surface-variant">Indicadores clave de la administración.</p>
            </div>
            <BaseBadge tone="primary">Marzo 2026</BaseBadge>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-3">
            <div class="rounded-xl bg-success-soft/50 p-3">
              <p class="text-[9.5px] text-on-surface-variant">Recaudado</p>
              <p class="mt-1 text-[17px] font-bold text-success">{{ compactCOP(paidTotal) }}</p>
              <p class="mt-0.5 text-[9px] text-on-surface-variant">{{ collectionRate }}% de la cartera</p>
            </div>
            <div class="rounded-xl bg-warning-soft/50 p-3">
              <p class="text-[9.5px] text-on-surface-variant">Por recaudar</p>
              <p class="mt-1 text-[17px] font-bold text-warning">{{ compactCOP(receivableTotal) }}</p>
              <p class="mt-0.5 text-[9px] text-on-surface-variant">2 facturas vencidas</p>
            </div>
            <div class="rounded-xl bg-primary-soft/50 p-3">
              <p class="text-[9.5px] text-on-surface-variant">Facturas</p>
              <p class="mt-1 text-[17px] font-bold text-primary">{{ invoices.length }}</p>
              <p class="mt-0.5 text-[9px] text-on-surface-variant">emitidas en marzo</p>
            </div>
            <div class="rounded-xl bg-secondary-soft/60 p-3">
              <p class="text-[9.5px] text-on-surface-variant">Pagos en línea</p>
              <p class="mt-1 text-[17px] font-bold text-secondary">68%</p>
              <p class="mt-0.5 text-[9px] text-on-surface-variant">por PSE</p>
            </div>
          </div>
          <div class="mt-4 flex items-start gap-2 rounded-xl border border-outline-variant/40 p-3">
            <AppIcon name="campaign" :size="16" class="mt-0.5 text-primary" />
            <p class="text-[10.5px] leading-4 text-on-surface-variant">
              <span class="font-semibold text-on-surface">Campaña de recaudo:</span> enviar recordatorio masivo a las familias con facturas vencidas antes del 25 de marzo.
            </p>
          </div>
        </BaseCard>
      </div>
    </template>

    <!-- ================= PORTAL ================= -->
    <template v-else>
      <div class="stagger grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard label="Saldo pendiente" :value="compactCOP(myBalance)" icon="account_balance_wallet" tone="warning" trend="1 factura" trend-label="por pagar" trend-direction="neutral" />
        <StatCard label="Pagado en 2026" :value="compactCOP(myPaid)" icon="check_circle" tone="success" trend="2 pagos" trend-label="confirmados" trend-direction="neutral" />
        <StatCard label="Próximo vencimiento" :value="nextInvoice ? formatDateNumeric(nextInvoice.dueDate) : '—'" icon="event" tone="primary" trend="Pensión" trend-label="abril 2026" trend-direction="neutral" />
        <StatCard label="Estado" value="Al día" icon="verified" tone="secondary" trend="Sin mora" trend-label="en marzo" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="gradient-primary relative overflow-hidden text-white xl:col-span-7" padding="lg">
          <div class="hero-pattern absolute inset-0 opacity-50" />
          <div class="relative flex h-full flex-col">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[10px] uppercase tracking-[0.12em] text-white/60">Próximo pago</p>
                <p class="mt-2 text-[15px] font-semibold">{{ nextInvoice?.concept ?? 'Sin pagos pendientes' }}</p>
                <p class="mt-1 text-[11px] text-white/65">Vence el {{ nextInvoice ? formatDateNumeric(nextInvoice.dueDate) : '—' }} · Camila Álvarez Rojas · 10°A</p>
              </div>
              <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15"><AppIcon name="receipt_long" :size="22" /></div>
            </div>
            <p class="mt-6 text-[40px] font-bold leading-none tracking-[-0.04em]">{{ formatCOP(nextInvoice?.amount ?? 0) }}</p>
            <div class="mt-5 flex flex-wrap items-center gap-2">
              <button class="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-[12px] font-semibold text-primary transition hover:bg-white/90" @click="openPayment(nextInvoice ?? undefined)">
                <AppIcon name="payments" :size="18" />
                Pagar en línea
              </button>
              <button class="inline-flex h-10 items-center gap-2 rounded-full border border-white/25 px-4 text-[11px] font-semibold text-white/85 transition hover:bg-white/10" @click="showToast('Recordatorio programado', 'Te avisaremos antes del vencimiento.', 'info')">
                <AppIcon name="notifications_active" :size="16" />
                Recordarme
              </button>
            </div>
            <div class="mt-auto grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
              <div><p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Pagado</p><p class="mt-1 text-[12px] font-semibold">{{ compactCOP(myPaid) }}</p></div>
              <div><p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Pendiente</p><p class="mt-1 text-[12px] font-semibold">{{ compactCOP(myBalance) }}</p></div>
              <div><p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Facturas</p><p class="mt-1 text-[12px] font-semibold">{{ myInvoices.length }}</p></div>
            </div>
          </div>
        </BaseCard>

        <div class="space-y-5 xl:col-span-5">
          <BaseCard padding="lg">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">Resumen de cuenta</p>
                <p class="mt-1 text-xs text-on-surface-variant">Año escolar 2026</p>
              </div>
              <BaseBadge tone="success" dot>Al día</BaseBadge>
            </div>
            <div class="mt-4 space-y-2.5">
              <div class="flex items-center justify-between rounded-xl bg-surface-low/70 px-3 py-2.5">
                <span class="text-[10.5px] text-on-surface-variant">Pensión mensual</span>
                <span class="text-[11.5px] font-semibold text-on-surface">{{ formatCOP(1250000) }}</span>
              </div>
              <div class="flex items-center justify-between rounded-xl bg-surface-low/70 px-3 py-2.5">
                <span class="text-[10.5px] text-on-surface-variant">Transporte</span>
                <span class="text-[11.5px] font-semibold text-on-surface">{{ formatCOP(280000) }}</span>
              </div>
              <div class="flex items-center justify-between rounded-xl bg-success-soft/50 px-3 py-2.5">
                <span class="text-[10.5px] text-on-surface-variant">Descuento por pronto pago</span>
                <span class="text-[11.5px] font-semibold text-success">-5%</span>
              </div>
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
            <p class="mt-3 flex items-center gap-1.5 text-[9.5px] text-on-surface-variant"><AppIcon name="verified_user" :size="13" class="text-success" /> Transacciones protegidas y simuladas.</p>
          </BaseCard>
        </div>
      </div>

      <BaseCard class="mt-5" padding="none">
        <div class="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Facturas y pagos</p>
            <p class="mt-1 text-xs text-on-surface-variant">Historial de movimientos de la cuenta.</p>
          </div>
          <BaseButton variant="outline" size="sm" icon="download" @click="showToast('Extracto descargado', 'El extracto se descargaría en PDF.', 'info')">Descargar extracto</BaseButton>
        </div>
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Concepto</th>
                <th>Vencimiento</th>
                <th>Valor</th>
                <th>Estado</th>
                <th>Método</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="invoice in myInvoices" :key="invoice.id">
                <td>
                  <p class="text-[11.5px] font-semibold text-on-surface">{{ invoice.concept }}</p>
                  <p class="text-[9.5px] text-on-surface-variant">{{ invoice.id }}</p>
                </td>
                <td class="text-[11px] text-on-surface-variant">{{ formatDateNumeric(invoice.dueDate) }}</td>
                <td class="text-[11.5px] font-semibold text-on-surface">{{ formatCOP(invoice.amount) }}</td>
                <td><BaseBadge :tone="statusTone(invoice.status)" dot>{{ invoice.status }}</BaseBadge></td>
                <td class="text-[11px] text-on-surface-variant">{{ invoice.method ?? '—' }}</td>
                <td>
                  <div class="flex items-center justify-end gap-1">
                    <BaseButton v-if="invoice.status !== 'Pagada'" variant="soft" size="sm" icon="payments" @click="openPayment(invoice)">Pagar</BaseButton>
                    <BaseButton v-else variant="ghost" size="sm" icon="download" square aria-label="Descargar comprobante" @click="downloadReceipt(invoice)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex items-center gap-2 border-t border-outline-variant/40 bg-surface-low/40 px-5 py-3.5 sm:px-6">
          <AppIcon name="info" :size="14" class="text-outline" />
          <p class="text-[10px] text-on-surface-variant">Los pagos realizados aquí son simulados y no afectan saldos reales.</p>
        </div>
      </BaseCard>

      <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <BaseCard padding="lg" hover>
          <div class="flex items-center justify-between">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><AppIcon name="description" :size="19" /></span>
            <BaseBadge tone="success">Disponible</BaseBadge>
          </div>
          <p class="mt-4 text-[13px] font-semibold text-on-surface">Certificado de pagos 2025</p>
          <p class="mt-1 text-[10.5px] text-on-surface-variant">Documento para declaración de renta.</p>
          <button class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline" @click="showToast('Certificado simulado', 'El documento se descargaría en la versión final.', 'info')">Descargar <AppIcon name="download" :size="13" /></button>
        </BaseCard>
        <BaseCard padding="lg" hover>
          <div class="flex items-center justify-between">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-success-soft text-success"><AppIcon name="savings" :size="19" /></span>
            <BaseBadge tone="primary">5% dcto.</BaseBadge>
          </div>
          <p class="mt-4 text-[13px] font-semibold text-on-surface">Pago anticipado del año</p>
          <p class="mt-1 text-[10.5px] text-on-surface-variant">Ahorra con el plan de pago anual.</p>
          <button class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline" @click="showToast('Plan anual', 'Solicitud registrada para revisión.', 'success')">Solicitar plan <AppIcon name="arrow_forward" :size="13" /></button>
        </BaseCard>
        <BaseCard padding="lg" hover>
          <div class="flex items-center justify-between">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-warning-soft text-warning"><AppIcon name="support_agent" :size="19" /></span>
            <BaseBadge tone="neutral">Lun – Vie</BaseBadge>
          </div>
          <p class="mt-4 text-[13px] font-semibold text-on-surface">¿Necesitas ayuda?</p>
          <p class="mt-1 text-[10.5px] text-on-surface-variant">Contacta a la secretaría de la institución.</p>
          <button class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline" @click="showToast('Contacto de secretaría', 'Se abriría una conversación con secretaría.', 'info')">Escribir <AppIcon name="mail" :size="13" /></button>
        </BaseCard>
      </div>
    </template>

    <!-- Modal de pago -->
    <BaseModal v-model="paymentOpen" title="Registrar pago" description="El pago es simulado y solo actualiza la maqueta." size="md">
      <div class="space-y-4">
        <div class="rounded-2xl bg-success-soft/40 p-4">
          <p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-success">Total a pagar</p>
          <p class="mt-1 text-[26px] font-bold leading-none text-on-surface">{{ formatCOP(invoices.find((invoice) => invoice.id === paymentForm.invoiceId)?.amount ?? 0) }}</p>
          <p class="mt-1 text-[10.5px] text-on-surface-variant">{{ invoices.find((invoice) => invoice.id === paymentForm.invoiceId)?.concept ?? 'Selecciona una factura' }}</p>
        </div>
        <div>
          <label class="label">Factura</label>
          <select v-model="paymentForm.invoiceId" class="select">
            <option v-for="invoice in payableInvoices" :key="invoice.id" :value="invoice.id">{{ invoice.concept }} · {{ formatCOP(invoice.amount) }}</option>
          </select>
        </div>
        <div>
          <label class="label">Método de pago</label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="method in ['PSE', 'Tarjeta', 'Nequi']"
              :key="method"
              type="button"
              class="flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-[10.5px] font-semibold transition"
              :class="paymentForm.method === method ? 'border-primary bg-primary-soft/40 text-primary' : 'border-outline-variant/60 text-on-surface-variant hover:border-primary/30'"
              @click="paymentForm.method = method"
            >
              <AppIcon :name="method === 'PSE' ? 'account_balance' : method === 'Tarjeta' ? 'credit_card' : 'smartphone'" :size="19" />
              {{ method }}
            </button>
          </div>
        </div>
        <div class="flex items-start gap-2 rounded-xl bg-surface-low/70 p-3">
          <AppIcon name="lock" :size="16" class="mt-0.5 text-success" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">Esta pasarela es parte de la maqueta. No se procesan cobros ni se solicitan datos financieros reales.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="paymentOpen = false">Cancelar</BaseButton>
        <BaseButton icon="lock" @click="confirmPayment">Confirmar pago</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
