import { z } from 'zod';

const SANDBOX_OPEN_DEALS = [
  {
    dealId: 'TL-DEAL-4091',
    title: 'Webshop Replatforming + ERP Koppeling 2027',
    companyName: 'Brouwer Installatietechniek B.V.',
    phase: 'Onderhandeling',
    estimatedValueEur: 38500,
    probabilityPct: 75,
    weightedValueEur: 28875,
    expectedClosingDate: '2026-12-18',
    accountManager: 'Sander Vermeer',
    daysInCurrentPhase: 6,
  },
  {
    dealId: 'TL-DEAL-4104',
    title: 'Jaarretainer Performance Marketing & Data Analytics',
    companyName: 'Rijnmond Medisch Centrum B.V.',
    phase: 'Mondeling akkoord',
    estimatedValueEur: 48000,
    probabilityPct: 90,
    weightedValueEur: 43200,
    expectedClosingDate: '2026-12-09',
    accountManager: 'Lotte Bakker',
    daysInCurrentPhase: 3,
  },
  {
    dealId: 'TL-DEAL-4112',
    title: 'B2B Klantportaal & Exact Online Integratie',
    companyName: 'Veluwe Staalconstructies B.V.',
    phase: 'Offerte verstuurd',
    estimatedValueEur: 24750,
    probabilityPct: 50,
    weightedValueEur: 12375,
    expectedClosingDate: '2027-01-15',
    accountManager: 'Sander Vermeer',
    daysInCurrentPhase: 14,
    followUpAlert: 'OVERDUE_FOLLOW_UP_14D',
  },
  {
    dealId: 'TL-DEAL-4119',
    title: 'AI Automatisering & EU n8n Migratie Traject',
    companyName: 'Oranje Groen Groothandel B.V.',
    phase: 'Offerte verstuurd',
    estimatedValueEur: 16500,
    probabilityPct: 60,
    weightedValueEur: 9900,
    expectedClosingDate: '2026-12-22',
    accountManager: 'Lotte Bakker',
    daysInCurrentPhase: 4,
  },
  {
    dealId: 'TL-DEAL-4126',
    title: 'Discovery Sprint Supply Chain Dashboard',
    companyName: 'Maasdelta Maritime Services B.V.',
    phase: 'Kwalificatie',
    estimatedValueEur: 12000,
    probabilityPct: 25,
    weightedValueEur: 3000,
    expectedClosingDate: '2027-01-30',
    accountManager: 'Daan de Groot',
    daysInCurrentPhase: 9,
  },
];

const SANDBOX_UNPAID_INVOICES = [
  {
    invoiceId: 'TL-INV-2026-1182',
    invoiceNumber: '2026-1182',
    companyName: 'Veluwe Staalconstructies B.V.',
    invoiceDate: '2026-10-12',
    dueDate: '2026-11-11',
    isOverdue: true,
    daysOverdue: 19,
    totalInclVatEur: 11979.0,
    totalExclVatEur: 9900.0,
    status: 'OVERDUE',
  },
  {
    invoiceId: 'TL-INV-2026-1154',
    invoiceNumber: '2026-1154',
    companyName: 'Brouwer Installatietechniek B.V.',
    invoiceDate: '2026-09-28',
    dueDate: '2026-10-28',
    isOverdue: true,
    daysOverdue: 33,
    totalInclVatEur: 18150.0,
    totalExclVatEur: 15000.0,
    status: 'OVERDUE',
  },
  {
    invoiceId: 'TL-INV-2026-1208',
    invoiceNumber: '2026-1208',
    companyName: 'Rijnmond Medisch Centrum B.V.',
    invoiceDate: '2026-11-18',
    dueDate: '2026-12-18',
    isOverdue: false,
    daysOverdue: 0,
    totalInclVatEur: 9680.0,
    totalExclVatEur: 8000.0,
    status: 'OPEN',
  },
  {
    invoiceId: 'TL-INV-2026-1215',
    invoiceNumber: '2026-1215',
    companyName: 'Oranje Groen Groothandel B.V.',
    invoiceDate: '2026-11-24',
    dueDate: '2026-12-24',
    isOverdue: false,
    daysOverdue: 0,
    totalInclVatEur: 5445.0,
    totalExclVatEur: 4500.0,
    status: 'OPEN',
  },
];

const SANDBOX_TOP_CLIENTS = [
  {
    companyId: 'TL-COMP-301',
    companyName: 'Rijnmond Medisch Centrum B.V.',
    sector: 'Zorg & Diagnostiek',
    accountManager: 'Lotte Bakker',
    revenueYtdEur: 146000,
    yoyGrowthPct: 24.5,
    pipelineValueEur: 48000,
    openBalanceEur: 9680,
    activeRetainerMonthlyEur: 8000,
  },
  {
    companyId: 'TL-COMP-218',
    companyName: 'Brouwer Installatietechniek B.V.',
    sector: 'Techniek & Installatie',
    accountManager: 'Sander Vermeer',
    revenueYtdEur: 118500,
    yoyGrowthPct: 14.2,
    pipelineValueEur: 38500,
    openBalanceEur: 18150,
    activeRetainerMonthlyEur: 4500,
  },
  {
    companyId: 'TL-COMP-412',
    companyName: 'Oranje Groen Groothandel B.V.',
    sector: 'Food & Retail',
    accountManager: 'Lotte Bakker',
    revenueYtdEur: 92400,
    yoyGrowthPct: 31.0,
    pipelineValueEur: 16500,
    openBalanceEur: 5445,
    activeRetainerMonthlyEur: 4500,
  },
  {
    companyId: 'TL-COMP-179',
    companyName: 'Veluwe Staalconstructies B.V.',
    sector: 'Maakindustrie',
    accountManager: 'Sander Vermeer',
    revenueYtdEur: 74800,
    yoyGrowthPct: -4.8,
    pipelineValueEur: 24750,
    openBalanceEur: 11979,
    activeRetainerMonthlyEur: 2750,
  },
  {
    companyId: 'TL-COMP-509',
    companyName: 'Maasdelta Maritime Services B.V.',
    sector: 'Maritiem & Haven',
    accountManager: 'Daan de Groot',
    revenueYtdEur: 61200,
    yoyGrowthPct: 9.6,
    pipelineValueEur: 12000,
    openBalanceEur: 0,
    activeRetainerMonthlyEur: 3200,
  },
];

export function createTeamleaderExactAdapter({ env = process.env, sandboxMode = true } = {}) {
  const accessToken = (env.TEAMLEADER_ACCESS_TOKEN || '').trim();
  const apiBase = (env.TEAMLEADER_API_BASE_URL || 'https://api.focus.teamleader.eu').replace(
    /\/+$/,
    ''
  );

  const hasLiveCredentials = Boolean(accessToken);
  const mode = !sandboxMode && hasLiveCredentials ? 'live' : 'sandbox';

  async function teamleaderPost(endpoint, body = {}) {
    const resp = await fetch(`${apiBase}/${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });

    if (!resp.ok) {
      throw new Error(`Teamleader Focus API '${endpoint}' failed (HTTP ${resp.status})`);
    }
    return resp.json();
  }

  return {
    id: 'teamleader-exact',
    name: 'Teamleader Focus / Exact CRM',
    mode,
    hasLiveCredentials,
    tools: [
      {
        name: 'crm_get_open_deals',
        title: 'CRM Openstaande Deals & Gewogen Pijplijn',
        description:
          'Haalt actieve openstaande verkoopkansen (deals) op uit Teamleader Focus / CRM inclusief totale en gewogen pijplijnwaarde, kanspercentage en opvolgrisico’s.',
        inputSchema: {
          minProbability: z
            .number()
            .min(0)
            .max(100)
            .optional()
            .default(0)
            .describe('Minimale slagingskans in procenten (0 t/m 100).'),
          phase: z
            .string()
            .max(80)
            .optional()
            .describe('Optioneel filter op deal-fase (bijv. "Offerte verstuurd" of "Onderhandeling").'),
          limit: z
            .number()
            .int()
            .min(1)
            .max(50)
            .optional()
            .default(20)
            .describe('Maximaal aantal deals.'),
        },
        async execute({ minProbability = 0, phase, limit = 20 }) {
          if (mode === 'live') {
            const payload = await teamleaderPost('deals.list', {
              filter: { status: ['open'] },
              page: { size: limit, number: 1 },
            });
            const deals = (payload.data || [])
              .map((d) => {
                const est = Number(d.estimated_value?.amount || 0);
                const prob = Math.round((Number(d.estimated_probability) || 0) * 100);
                return {
                  dealId: d.id,
                  title: d.title,
                  estimatedValueEur: est,
                  probabilityPct: prob,
                  weightedValueEur: Number(((est * prob) / 100).toFixed(2)),
                  expectedClosingDate: d.estimated_closing_date || null,
                };
              })
              .filter((d) => d.probabilityPct >= minProbability);

            return {
              recordCount: deals.length,
              data: {
                source: 'teamleader-focus-api-v2',
                mode: 'live',
                openDealCount: deals.length,
                totalPipelineEur: deals.reduce((s, d) => s + d.estimatedValueEur, 0),
                weightedPipelineEur: Number(
                  deals.reduce((s, d) => s + d.weightedValueEur, 0).toFixed(2)
                ),
                deals,
              },
            };
          }

          const phaseNeedle = phase ? phase.trim().toLowerCase() : null;
          const deals = SANDBOX_OPEN_DEALS.filter((d) => {
            if (d.probabilityPct < minProbability) return false;
            if (phaseNeedle && !d.phase.toLowerCase().includes(phaseNeedle)) return false;
            return true;
          }).slice(0, limit);

          const totalPipelineEur = deals.reduce((s, d) => s + d.estimatedValueEur, 0);
          const weightedPipelineEur = deals.reduce((s, d) => s + d.weightedValueEur, 0);

          return {
            recordCount: deals.length,
            data: {
              source: 'teamleader-focus-api-v2',
              mode: 'sandbox',
              filters: { minProbability, phase: phase || null },
              summary: {
                openDealCount: deals.length,
                totalPipelineEur,
                weightedPipelineEur,
                avgProbabilityPct:
                  deals.length > 0
                    ? Math.round(
                        deals.reduce((s, d) => s + d.probabilityPct, 0) / deals.length
                      )
                    : 0,
                stalledDealsCount: deals.filter((d) => d.daysInCurrentPhase >= 14).length,
                currency: 'EUR',
              },
              deals,
            },
          };
        },
      },

      {
        name: 'crm_get_unpaid_invoices',
        title: 'CRM Openstaande & Vervallen Facturen',
        description:
          'Toont onbetaalde verkoopfacturen uit Teamleader Focus / Exact inclusief vervaldatum, btw-bedragen en filter op uitsluitend vervallen facturen.',
        inputSchema: {
          onlyOverdue: z
            .boolean()
            .optional()
            .default(false)
            .describe('Indien true worden alleen reeds vervallen facturen teruggegeven.'),
          limit: z
            .number()
            .int()
            .min(1)
            .max(50)
            .optional()
            .default(25)
            .describe('Maximaal aantal facturen.'),
        },
        async execute({ onlyOverdue = false, limit = 25 }) {
          if (mode === 'live') {
            const payload = await teamleaderPost('invoices.list', {
              filter: { status: ['outstanding'] },
              page: { size: limit, number: 1 },
            });
            const todayIso = new Date().toISOString().slice(0, 10);
            const invoices = (payload.data || [])
              .map((inv) => {
                const due = inv.due_on || null;
                const isOverdue = Boolean(due && due < todayIso);
                return {
                  invoiceId: inv.id,
                  invoiceNumber: inv.invoice_number,
                  invoiceDate: inv.invoice_date,
                  dueDate: due,
                  isOverdue,
                  totalInclVatEur: Number(inv.total?.tax_inclusive?.amount || 0),
                  status: inv.status,
                };
              })
              .filter((inv) => (!onlyOverdue ? true : inv.isOverdue));

            return {
              recordCount: invoices.length,
              data: {
                source: 'teamleader-focus-api-v2',
                mode: 'live',
                onlyOverdue,
                unpaidCount: invoices.length,
                totalInclVatEur: Number(
                  invoices.reduce((s, i) => s + i.totalInclVatEur, 0).toFixed(2)
                ),
                invoices,
              },
            };
          }

          const invoices = SANDBOX_UNPAID_INVOICES.filter(
            (inv) => (!onlyOverdue ? true : inv.isOverdue)
          ).slice(0, limit);

          return {
            recordCount: invoices.length,
            data: {
              source: 'teamleader-focus-api-v2',
              mode: 'sandbox',
              onlyOverdue,
              summary: {
                unpaidInvoiceCount: invoices.length,
                overdueCount: invoices.filter((i) => i.isOverdue).length,
                totalInclVatEur: Number(
                  invoices.reduce((s, i) => s + i.totalInclVatEur, 0).toFixed(2)
                ),
                totalExclVatEur: Number(
                  invoices.reduce((s, i) => s + i.totalExclVatEur, 0).toFixed(2)
                ),
                currency: 'EUR',
              },
              invoices,
            },
          };
        },
      },

      {
        name: 'crm_get_top_clients',
        title: 'CRM Top B2B Klanten & Omzetgroei',
        description:
          'Rangschikt de belangrijkste zakelijke klanten op YTD-omzet, open pijplijnwaarde of openstaand saldo inclusief YoY-groei en vaste retainerwaarde.',
        inputSchema: {
          metric: z
            .enum(['revenue_ytd', 'pipeline_value', 'open_balance'])
            .optional()
            .default('revenue_ytd')
            .describe('Rangschikkingsmetric: revenue_ytd, pipeline_value of open_balance.'),
          limit: z
            .number()
            .int()
            .min(1)
            .max(25)
            .optional()
            .default(10)
            .describe('Aantal top-klanten om terug te geven.'),
        },
        async execute({ metric = 'revenue_ytd', limit = 10 }) {
          if (mode === 'live') {
            const payload = await teamleaderPost('companies.list', {
              page: { size: limit, number: 1 },
            });
            const clients = (payload.data || []).map((c) => ({
              companyId: c.id,
              companyName: c.name,
              vatNumber: c.vat_number || null,
              website: c.website || null,
            }));
            return {
              recordCount: clients.length,
              data: {
                source: 'teamleader-focus-api-v2',
                mode: 'live',
                metric,
                clientCount: clients.length,
                clients,
              },
            };
          }

          const fieldMap = {
            revenue_ytd: 'revenueYtdEur',
            pipeline_value: 'pipelineValueEur',
            open_balance: 'openBalanceEur',
          };
          const sortField = fieldMap[metric] || 'revenueYtdEur';

          const clients = [...SANDBOX_TOP_CLIENTS]
            .sort((a, b) => b[sortField] - a[sortField])
            .slice(0, limit);

          return {
            recordCount: clients.length,
            data: {
              source: 'teamleader-focus-api-v2',
              mode: 'sandbox',
              metric,
              summary: {
                clientCount: clients.length,
                combinedRevenueYtdEur: clients.reduce((s, c) => s + c.revenueYtdEur, 0),
                combinedMonthlyRetainerEur: clients.reduce(
                  (s, c) => s + c.activeRetainerMonthlyEur,
                  0
                ),
                currency: 'EUR',
              },
              clients,
            },
          };
        },
      },
    ],
  };
}
