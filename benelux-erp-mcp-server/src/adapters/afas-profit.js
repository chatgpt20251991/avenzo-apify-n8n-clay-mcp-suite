import { z } from 'zod';

const SANDBOX_OVERDUE_INVOICES = [
  {
    invoiceNumber: 'VF-2026-0841',
    debtorId: 'DEB-1042',
    debtorName: 'Van Dijk Logistiek B.V.',
    invoiceDate: '2026-09-14',
    dueDate: '2026-10-14',
    daysOverdue: 47,
    openAmountEur: 14850.0,
    reminderLevel: 2,
    paymentTermDays: 30,
    riskBucket: '31-60_DAYS',
  },
  {
    invoiceNumber: 'VF-2026-0792',
    debtorId: 'DEB-1088',
    debtorName: 'De Vries Bouwgroep B.V.',
    invoiceDate: '2026-08-22',
    dueDate: '2026-09-21',
    daysOverdue: 70,
    openAmountEur: 22400.0,
    reminderLevel: 3,
    paymentTermDays: 30,
    riskBucket: '61-90_DAYS',
  },
  {
    invoiceNumber: 'VF-2026-0915',
    debtorId: 'DEB-1103',
    debtorName: 'Noordzee Techniek B.V.',
    invoiceDate: '2026-10-18',
    dueDate: '2026-11-17',
    daysOverdue: 13,
    openAmountEur: 6725.5,
    reminderLevel: 1,
    paymentTermDays: 30,
    riskBucket: '1-30_DAYS',
  },
  {
    invoiceNumber: 'VF-2026-0698',
    debtorId: 'DEB-1019',
    debtorName: 'Koster Wholesale Nederland B.V.',
    invoiceDate: '2026-07-28',
    dueDate: '2026-08-27',
    daysOverdue: 95,
    openAmountEur: 9380.0,
    reminderLevel: 4,
    paymentTermDays: 30,
    riskBucket: '90_PLUS_DAYS',
  },
  {
    invoiceNumber: 'VF-2026-0934',
    debtorId: 'DEB-1127',
    debtorName: 'Hanseatic Food Solutions B.V.',
    invoiceDate: '2026-10-25',
    dueDate: '2026-11-24',
    daysOverdue: 6,
    openAmountEur: 4190.0,
    reminderLevel: 0,
    paymentTermDays: 30,
    riskBucket: '1-30_DAYS',
  },
];

const SANDBOX_CUSTOMER_MARGINS = [
  {
    debtorId: 'DEB-1103',
    customerName: 'Noordzee Techniek B.V.',
    sector: 'Industrie & Maritiem',
    revenueEur: 184500,
    directCostEur: 112300,
    grossMarginEur: 72200,
    grossMarginPct: 39.1,
    effectiveHourlyRateEur: 118.5,
    trendVsPriorPeriodPct: 6.4,
  },
  {
    debtorId: 'DEB-1042',
    customerName: 'Van Dijk Logistiek B.V.',
    sector: 'Transport & Logistiek',
    revenueEur: 142000,
    directCostEur: 98900,
    grossMarginEur: 43100,
    grossMarginPct: 30.4,
    effectiveHourlyRateEur: 97.2,
    trendVsPriorPeriodPct: -2.1,
  },
  {
    debtorId: 'DEB-1127',
    customerName: 'Hanseatic Food Solutions B.V.',
    sector: 'Agri & Food',
    revenueEur: 116800,
    directCostEur: 64200,
    grossMarginEur: 52600,
    grossMarginPct: 45.0,
    effectiveHourlyRateEur: 129.0,
    trendVsPriorPeriodPct: 11.8,
  },
  {
    debtorId: 'DEB-1088',
    customerName: 'De Vries Bouwgroep B.V.',
    sector: 'Bouw & Infra',
    revenueEur: 98400,
    directCostEur: 83100,
    grossMarginEur: 15300,
    grossMarginPct: 15.5,
    effectiveHourlyRateEur: 74.0,
    trendVsPriorPeriodPct: -8.7,
    marginAlert: 'BELOW_TARGET_25_PCT',
  },
  {
    debtorId: 'DEB-1019',
    customerName: 'Koster Wholesale Nederland B.V.',
    sector: 'Groothandel',
    revenueEur: 76200,
    directCostEur: 49500,
    grossMarginEur: 26700,
    grossMarginPct: 35.0,
    effectiveHourlyRateEur: 106.4,
    trendVsPriorPeriodPct: 1.9,
  },
];

const SANDBOX_PROJECT_HOURS = [
  {
    projectId: 'PRJ-2026-104',
    projectName: 'ERP Migratie & AFAS Koppeling Fase 2',
    customerName: 'Noordzee Techniek B.V.',
    status: 'ACTIVE',
    budgetHours: 240,
    loggedHours: 198.5,
    billableHours: 192.0,
    nonBillableHours: 6.5,
    utilizationPct: 82.7,
    overBudgetHours: 0,
    hourlyRateEur: 125.0,
  },
  {
    projectId: 'PRJ-2026-089',
    projectName: 'Jaarrekening & Fiscale Herstructurering 2026',
    customerName: 'De Vries Bouwgroep B.V.',
    status: 'OVER_BUDGET',
    budgetHours: 120,
    loggedHours: 154.0,
    billableHours: 120.0,
    nonBillableHours: 34.0,
    utilizationPct: 128.3,
    overBudgetHours: 34.0,
    hourlyRateEur: 115.0,
    unbilledLeakageEur: 3910.0,
  },
  {
    projectId: 'PRJ-2026-112',
    projectName: 'WMS Magazijnautomatisering & EDI',
    customerName: 'Van Dijk Logistiek B.V.',
    status: 'OVER_BUDGET',
    budgetHours: 160,
    loggedHours: 176.5,
    billableHours: 160.0,
    nonBillableHours: 16.5,
    utilizationPct: 110.3,
    overBudgetHours: 16.5,
    hourlyRateEur: 120.0,
    unbilledLeakageEur: 1980.0,
  },
  {
    projectId: 'PRJ-2026-119',
    projectName: 'CSRD Duurzaamheidsrapportage Q4',
    customerName: 'Hanseatic Food Solutions B.V.',
    status: 'ACTIVE',
    budgetHours: 90,
    loggedHours: 58.0,
    billableHours: 56.5,
    nonBillableHours: 1.5,
    utilizationPct: 64.4,
    overBudgetHours: 0,
    hourlyRateEur: 135.0,
  },
];

const PERIOD_MULTIPLIERS = {
  MTD: 0.09,
  QTD: 0.26,
  YTD: 0.92,
  LAST_12M: 1.0,
};

function encodeAfasToken(rawToken) {
  const trimmed = rawToken.trim();
  // AFAS Profit accepts `Authorization: AfasToken <base64(xmlToken)>`
  if (trimmed.startsWith('<')) {
    return Buffer.from(trimmed, 'utf8').toString('base64');
  }
  return trimmed;
}

export function createAfasProfitAdapter({ env = process.env, sandboxMode = true } = {}) {
  const envUrl = (env.AFAS_ENV_URL || '').trim().replace(/\/+$/, '');
  const rawToken = (env.AFAS_TOKEN || '').trim();
  const connectors = {
    invoices: (env.AFAS_CONNECTOR_INVOICES || 'Profit_Openstaande_Facturen').trim(),
    margins: (env.AFAS_CONNECTOR_MARGINS || 'Profit_Klantmarge_Rapport').trim(),
    hours: (env.AFAS_CONNECTOR_HOURS || 'Profit_Project_Uren').trim(),
  };

  const hasLiveCredentials = Boolean(envUrl && rawToken);
  const mode = !sandboxMode && hasLiveCredentials ? 'live' : 'sandbox';

  async function afasGetConnector(connectorName, params = {}) {
    const url = new URL(`${envUrl}/connectors/${encodeURIComponent(connectorName)}`);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    }

    const resp = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `AfasToken ${encodeAfasToken(rawToken)}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(20_000),
    });

    if (!resp.ok) {
      throw new Error(`AFAS Profit GetConnector '${connectorName}' failed (HTTP ${resp.status})`);
    }
    const payload = await resp.json();
    return Array.isArray(payload.rows) ? payload.rows : [];
  }

  return {
    id: 'afas-profit',
    name: 'AFAS Profit REST GetConnectors',
    mode,
    hasLiveCredentials,
    tools: [
      {
        name: 'afas_get_overdue_invoices',
        title: 'AFAS Profit Vervallen Debiteurenfacturen',
        description:
          'Haalt vervallen openstaande verkoopfacturen op uit AFAS Profit met ouderdomsanalyse (30/60/90+ dagen), aanmaningsniveau en totaal openstaand cashflow-risico in EUR.',
        inputSchema: {
          minDaysOverdue: z
            .number()
            .int()
            .min(1)
            .max(365)
            .optional()
            .default(1)
            .describe('Minimaal aantal dagen na vervaldatum (standaard 1 dag).'),
          limit: z
            .number()
            .int()
            .min(1)
            .max(50)
            .optional()
            .default(25)
            .describe('Maximaal aantal facturen om terug te geven.'),
        },
        async execute({ minDaysOverdue = 1, limit = 25 }) {
          if (mode === 'live') {
            const rows = await afasGetConnector(connectors.invoices, {
              skip: 0,
              take: limit,
              filterfieldids: 'DagenVervallen',
              filtervalues: String(minDaysOverdue),
              operatortypes: '4', // >= in AFAS Profit GetConnector syntax
            });
            return {
              recordCount: rows.length,
              data: {
                source: 'afas-profit-rest',
                mode: 'live',
                connector: connectors.invoices,
                minDaysOverdue,
                overdueCount: rows.length,
                invoices: rows,
              },
            };
          }

          const invoices = SANDBOX_OVERDUE_INVOICES.filter(
            (inv) => inv.daysOverdue >= minDaysOverdue
          )
            .sort((a, b) => b.daysOverdue - a.daysOverdue)
            .slice(0, limit);

          const totalOverdueEur = Number(
            invoices.reduce((s, inv) => s + inv.openAmountEur, 0).toFixed(2)
          );
          const over60DaysEur = Number(
            invoices
              .filter((inv) => inv.daysOverdue > 60)
              .reduce((s, inv) => s + inv.openAmountEur, 0)
              .toFixed(2)
          );
          const avgDaysOverdue =
            invoices.length > 0
              ? Math.round(
                  invoices.reduce((s, inv) => s + inv.daysOverdue, 0) / invoices.length
                )
              : 0;

          return {
            recordCount: invoices.length,
            data: {
              source: 'afas-profit-rest',
              mode: 'sandbox',
              connector: connectors.invoices,
              minDaysOverdue,
              summary: {
                overdueInvoiceCount: invoices.length,
                totalOverdueEur,
                criticalOver60DaysEur: over60DaysEur,
                averageDaysOverdue: avgDaysOverdue,
                currency: 'EUR',
              },
              invoices,
            },
          };
        },
      },

      {
        name: 'afas_get_customer_margin_report',
        title: 'AFAS Profit Klantmarge & Rendementsrapport',
        description:
          'Toont brutomarge in EUR en percentage per zakelijke klant uit AFAS Profit, inclusief effectief uurtarief en waarschuwingen op klanten onder de margedoelstelling.',
        inputSchema: {
          period: z
            .enum(['MTD', 'QTD', 'YTD', 'LAST_12M'])
            .optional()
            .default('YTD')
            .describe('Rapportageperiode: MTD, QTD, YTD of LAST_12M.'),
          sortBy: z
            .enum(['margin_eur', 'margin_pct', 'revenue_eur'])
            .optional()
            .default('margin_eur')
            .describe('Sorteervolgorde van klanten (hoog naar laag).'),
          limit: z
            .number()
            .int()
            .min(1)
            .max(50)
            .optional()
            .default(20)
            .describe('Maximaal aantal klanten.'),
        },
        async execute({ period = 'YTD', sortBy = 'margin_eur', limit = 20 }) {
          if (mode === 'live') {
            const rows = await afasGetConnector(connectors.margins, {
              skip: 0,
              take: limit,
            });
            return {
              recordCount: rows.length,
              data: {
                source: 'afas-profit-rest',
                mode: 'live',
                connector: connectors.margins,
                period,
                customerCount: rows.length,
                customers: rows,
              },
            };
          }

          const mult = PERIOD_MULTIPLIERS[period] || 1;
          const sortField =
            sortBy === 'margin_pct'
              ? 'grossMarginPct'
              : sortBy === 'revenue_eur'
                ? 'revenueEur'
                : 'grossMarginEur';

          const customers = SANDBOX_CUSTOMER_MARGINS.map((c) => {
            const revenueEur = Math.round(c.revenueEur * mult);
            const directCostEur = Math.round(c.directCostEur * mult);
            const grossMarginEur = revenueEur - directCostEur;
            return {
              ...c,
              revenueEur,
              directCostEur,
              grossMarginEur,
              grossMarginPct: Number(((grossMarginEur / Math.max(1, revenueEur)) * 100).toFixed(1)),
            };
          })
            .sort((a, b) => b[sortField] - a[sortField])
            .slice(0, limit);

          const totalRevenueEur = customers.reduce((s, c) => s + c.revenueEur, 0);
          const totalMarginEur = customers.reduce((s, c) => s + c.grossMarginEur, 0);

          return {
            recordCount: customers.length,
            data: {
              source: 'afas-profit-rest',
              mode: 'sandbox',
              connector: connectors.margins,
              period,
              summary: {
                customerCount: customers.length,
                totalRevenueEur,
                totalGrossMarginEur: totalMarginEur,
                blendedMarginPct: Number(
                  ((totalMarginEur / Math.max(1, totalRevenueEur)) * 100).toFixed(1)
                ),
                customersBelowTargetCount: customers.filter((c) => c.grossMarginPct < 25).length,
                currency: 'EUR',
              },
              customers,
            },
          };
        },
      },

      {
        name: 'afas_get_project_hours',
        title: 'AFAS Profit Projecturen & Budgetbewaking',
        description:
          'Geeft overzicht van geboekte versus gebudgetteerde projecturen in AFAS Profit, declarabiliteit en onfactureerbare meerwerk-lekkage in EUR.',
        inputSchema: {
          status: z
            .enum(['ALL', 'ACTIVE', 'OVER_BUDGET'])
            .optional()
            .default('ALL')
            .describe('Filter projecten op ALL, ACTIVE of OVER_BUDGET.'),
          limit: z
            .number()
            .int()
            .min(1)
            .max(50)
            .optional()
            .default(20)
            .describe('Maximaal aantal projecten.'),
        },
        async execute({ status = 'ALL', limit = 20 }) {
          if (mode === 'live') {
            const rows = await afasGetConnector(connectors.hours, {
              skip: 0,
              take: limit,
            });
            return {
              recordCount: rows.length,
              data: {
                source: 'afas-profit-rest',
                mode: 'live',
                connector: connectors.hours,
                status,
                projectCount: rows.length,
                projects: rows,
              },
            };
          }

          const projects = SANDBOX_PROJECT_HOURS.filter(
            (p) => status === 'ALL' || p.status === status
          ).slice(0, limit);

          const totalLogged = Number(projects.reduce((s, p) => s + p.loggedHours, 0).toFixed(1));
          const totalBillable = Number(
            projects.reduce((s, p) => s + p.billableHours, 0).toFixed(1)
          );
          const totalLeakageEur = Number(
            projects.reduce((s, p) => s + (p.unbilledLeakageEur || 0), 0).toFixed(2)
          );

          return {
            recordCount: projects.length,
            data: {
              source: 'afas-profit-rest',
              mode: 'sandbox',
              connector: connectors.hours,
              statusFilter: status,
              summary: {
                projectCount: projects.length,
                overBudgetProjectCount: projects.filter((p) => p.status === 'OVER_BUDGET').length,
                totalLoggedHours: totalLogged,
                totalBillableHours: totalBillable,
                billabilityPct: Number(
                  ((totalBillable / Math.max(1, totalLogged)) * 100).toFixed(1)
                ),
                estimatedUnbilledLeakageEur: totalLeakageEur,
                currency: 'EUR',
              },
              projects,
            },
          };
        },
      },
    ],
  };
}
