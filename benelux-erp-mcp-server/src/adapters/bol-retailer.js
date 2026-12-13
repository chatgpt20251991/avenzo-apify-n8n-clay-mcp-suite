import { z } from 'zod';

const BOL_MEDIA_TYPE = 'application/vnd.retailer.v10+json';

// Realistic Dutch Bol.com e-commerce sandbox dataset (AVG-safe: zero consumer PII)
const SANDBOX_OPEN_ORDERS = [
  {
    orderId: 'BOL-1048927101',
    orderPlacedDateTime: '2026-11-30T08:14:22+01:00',
    fulfilmentMethod: 'FBR',
    countryCode: 'NL',
    items: [
      { sku: 'NH-CHAIR-PRO-BLK', ean: '8719324001124', title: 'Ergonomische Bureaustoel Pro Mesh - Zwart', quantity: 2, unitPriceEur: 249.0 },
    ],
    totalValueEur: 498.0,
    latestDeliveryDate: '2026-12-01',
    slaRisk: 'HIGH_SHIP_TODAY',
  },
  {
    orderId: 'BOL-1048927144',
    orderPlacedDateTime: '2026-11-30T09:05:11+01:00',
    fulfilmentMethod: 'FBB',
    countryCode: 'BE',
    items: [
      { sku: 'NH-AIRFRY-XXL-7L', ean: '8719324002411', title: 'Heteluchtfriteuse Airfryer XXL 7 Liter Digitaal', quantity: 1, unitPriceEur: 119.95 },
      { sku: 'NH-AIRFRY-LINER-50', ean: '8719324002497', title: 'Airfryer Bakpapier Inlegvellen 50 stuks', quantity: 2, unitPriceEur: 9.95 },
    ],
    totalValueEur: 139.85,
    latestDeliveryDate: '2026-12-02',
    slaRisk: 'ON_TRACK',
  },
  {
    orderId: 'BOL-1048927189',
    orderPlacedDateTime: '2026-11-30T10:42:05+01:00',
    fulfilmentMethod: 'FBR',
    countryCode: 'NL',
    items: [
      { sku: 'NH-THERMO-SMART-V2', ean: '8719324003302', title: 'Slimme WiFi Thermostaat Starterkit OpenTherm', quantity: 1, unitPriceEur: 169.0 },
    ],
    totalValueEur: 169.0,
    latestDeliveryDate: '2026-12-01',
    slaRisk: 'HIGH_SHIP_TODAY',
  },
  {
    orderId: 'BOL-1048927215',
    orderPlacedDateTime: '2026-11-30T11:28:49+01:00',
    fulfilmentMethod: 'FBB',
    countryCode: 'NL',
    items: [
      { sku: 'NH-LINNEN-240-ZAND', ean: '8719324004880', title: '100% Gewassen Linnen Dekbedovertrek 240x220 - Zand', quantity: 1, unitPriceEur: 154.5 },
    ],
    totalValueEur: 154.5,
    latestDeliveryDate: '2026-12-02',
    slaRisk: 'ON_TRACK',
  },
  {
    orderId: 'BOL-1048927260',
    orderPlacedDateTime: '2026-11-30T13:17:33+01:00',
    fulfilmentMethod: 'FBR',
    countryCode: 'BE',
    items: [
      { sku: 'NH-ANC-HEADSET-SLV', ean: '8719324005115', title: 'Draadloze ANC Koptelefoon 60u Batterij - Zilver', quantity: 3, unitPriceEur: 89.0 },
    ],
    totalValueEur: 267.0,
    latestDeliveryDate: '2026-12-02',
    slaRisk: 'ON_TRACK',
  },
];

const SANDBOX_RETURNS = [
  {
    returnId: 'RET-8891201',
    daysAgo: 2,
    handled: false,
    fulfilmentMethod: 'FBR',
    sku: 'NH-LINNEN-240-ZAND',
    ean: '8719324004880',
    title: '100% Gewassen Linnen Dekbedovertrek 240x220 - Zand',
    quantity: 1,
    valueEur: 154.5,
    returnCostEur: 11.4,
    mainReason: 'TE_GROOT_TE_KLEIN',
    detailedReason: 'Maat 240x220 paste niet op tweepersoons dekbed 200x200',
  },
  {
    returnId: 'RET-8891165',
    daysAgo: 4,
    handled: false,
    fulfilmentMethod: 'FBR',
    sku: 'NH-CHAIR-PRO-BLK',
    ean: '8719324001124',
    title: 'Ergonomische Bureaustoel Pro Mesh - Zwart',
    quantity: 1,
    valueEur: 249.0,
    returnCostEur: 24.5,
    mainReason: 'BESCHADIGD',
    detailedReason: 'Armleuning kras door te dunne binnendoos tijdens transport',
  },
  {
    returnId: 'RET-8891090',
    daysAgo: 6,
    handled: true,
    fulfilmentMethod: 'FBB',
    sku: 'NH-LINNEN-240-ZAND',
    ean: '8719324004880',
    title: '100% Gewassen Linnen Dekbedovertrek 240x220 - Zand',
    quantity: 2,
    valueEur: 309.0,
    returnCostEur: 18.8,
    mainReason: 'NIET_NAAR_VERWACHTING',
    detailedReason: 'Kleur oogt warmer op foto dan in daglicht',
  },
  {
    returnId: 'RET-8890944',
    daysAgo: 11,
    handled: true,
    fulfilmentMethod: 'FBR',
    sku: 'NH-THERMO-SMART-V2',
    ean: '8719324003302',
    title: 'Slimme WiFi Thermostaat Starterkit OpenTherm',
    quantity: 1,
    valueEur: 169.0,
    returnCostEur: 12.1,
    mainReason: 'DEFECT_OF_INCOMPLEET',
    detailedReason: 'Klant had aan/uit ketel zonder OpenTherm-module',
  },
  {
    returnId: 'RET-8890812',
    daysAgo: 18,
    handled: true,
    fulfilmentMethod: 'FBR',
    sku: 'NH-CHAIR-PRO-BLK',
    ean: '8719324001124',
    title: 'Ergonomische Bureaustoel Pro Mesh - Zwart',
    quantity: 1,
    valueEur: 249.0,
    returnCostEur: 24.5,
    mainReason: 'BESCHADIGD',
    detailedReason: 'Hoek van verpakking ingedeukt, gasveer los in doos',
  },
  {
    returnId: 'RET-8890501',
    daysAgo: 34,
    handled: true,
    fulfilmentMethod: 'FBB',
    sku: 'NH-AIRFRY-XXL-7L',
    ean: '8719324002411',
    title: 'Heteluchtfriteuse Airfryer XXL 7 Liter Digitaal',
    quantity: 1,
    valueEur: 119.95,
    returnCostEur: 9.8,
    mainReason: 'NIET_NAAR_VERWACHTING',
    detailedReason: 'Past niet onder lage keukenkastjes (hoogte 36 cm)',
  },
];

const SANDBOX_INVENTORY = [
  {
    sku: 'NH-AIRFRY-XXL-7L',
    ean: '8719324002411',
    title: 'Heteluchtfriteuse Airfryer XXL 7 Liter Digitaal',
    fulfilmentMethod: 'FBB',
    availableStock: 6,
    reservedStock: 4,
    avgDailySales: 3.4,
    unitPriceEur: 119.95,
    supplierLeadTimeDays: 10,
  },
  {
    sku: 'NH-THERMO-SMART-V2',
    ean: '8719324003302',
    title: 'Slimme WiFi Thermostaat Starterkit OpenTherm',
    fulfilmentMethod: 'FBR',
    availableStock: 9,
    reservedStock: 2,
    avgDailySales: 2.1,
    unitPriceEur: 169.0,
    supplierLeadTimeDays: 7,
  },
  {
    sku: 'NH-CHAIR-PRO-BLK',
    ean: '8719324001124',
    title: 'Ergonomische Bureaustoel Pro Mesh - Zwart',
    fulfilmentMethod: 'FBR',
    availableStock: 14,
    reservedStock: 3,
    avgDailySales: 1.6,
    unitPriceEur: 249.0,
    supplierLeadTimeDays: 14,
  },
  {
    sku: 'NH-LINNEN-240-ZAND',
    ean: '8719324004880',
    title: '100% Gewassen Linnen Dekbedovertrek 240x220 - Zand',
    fulfilmentMethod: 'FBB',
    availableStock: 19,
    reservedStock: 1,
    avgDailySales: 1.2,
    unitPriceEur: 154.5,
    supplierLeadTimeDays: 12,
  },
  {
    sku: 'NH-ANC-HEADSET-SLV',
    ean: '8719324005115',
    title: 'Draadloze ANC Koptelefoon 60u Batterij - Zilver',
    fulfilmentMethod: 'FBR',
    availableStock: 42,
    reservedStock: 5,
    avgDailySales: 2.0,
    unitPriceEur: 89.0,
    supplierLeadTimeDays: 9,
  },
];

export function createBolRetailerAdapter({ env = process.env, sandboxMode = true } = {}) {
  const clientId = (env.BOL_CLIENT_ID || '').trim();
  const clientSecret = (env.BOL_CLIENT_SECRET || '').trim();
  const apiBase = (env.BOL_API_BASE_URL || 'https://api.bol.com/retailer').replace(/\/+$/, '');
  const tokenUrl = (env.BOL_TOKEN_URL || 'https://login.bol.com/token').trim();

  const hasLiveCredentials = Boolean(clientId && clientSecret);
  const mode = !sandboxMode && hasLiveCredentials ? 'live' : 'sandbox';

  let cachedToken = null;
  let tokenExpiresAt = 0;

  async function getAccessToken() {
    if (cachedToken && Date.now() < tokenExpiresAt - 30_000) {
      return cachedToken;
    }
    const basic = Buffer.from(`${clientId}:${clientSecret}`, 'utf8').toString('base64');
    const resp = await fetch(`${tokenUrl}?grant_type=client_credentials`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!resp.ok) {
      throw new Error(`Bol.com OAuth2 token error (HTTP ${resp.status})`);
    }
    const data = await resp.json();
    cachedToken = data.access_token;
    tokenExpiresAt = Date.now() + (Number(data.expires_in) || 299) * 1000;
    return cachedToken;
  }

  async function bolFetch(endpointPath, queryParams = {}) {
    const token = await getAccessToken();
    const url = new URL(`${apiBase}${endpointPath}`);
    for (const [k, v] of Object.entries(queryParams)) {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    }

    const resp = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: BOL_MEDIA_TYPE,
      },
      signal: AbortSignal.timeout(20_000),
    });

    if (!resp.ok) {
      throw new Error(`Bol.com Retailer API v10 error on ${endpointPath} (HTTP ${resp.status})`);
    }
    return resp.json();
  }

  return {
    id: 'bol-retailer',
    name: 'Bol.com Retailer API v10',
    mode,
    hasLiveCredentials,
    tools: [
      {
        name: 'bol_get_open_orders',
        title: 'Bol.com Openstaande Bestellingen',
        description:
          'Haalt actuele openstaande Bol.com bestellingen op (FBR en/of FBB) inclusief verzenddeadline en SLA-risico. Read-only en AVG-veilig (geen consument-NAW).',
        inputSchema: {
          fulfilmentMethod: z
            .enum(['ALL', 'FBR', 'FBB'])
            .optional()
            .default('ALL')
            .describe('Filter op fulfilmentmethode: ALL, FBR (eigen verzending) of FBB (Logistiek via bol).'),
          limit: z
            .number()
            .int()
            .min(1)
            .max(50)
            .optional()
            .default(20)
            .describe('Maximaal aantal openstaande bestellingen om terug te geven.'),
        },
        async execute({ fulfilmentMethod = 'ALL', limit = 20 }) {
          if (mode === 'live') {
            const payload = await bolFetch('/orders', {
              'fulfilment-method': fulfilmentMethod,
              status: 'OPEN',
              page: 1,
            });
            const rawOrders = (payload.orders || []).slice(0, limit).map((o) => ({
              orderId: o.orderId,
              orderPlacedDateTime: o.orderPlacedDateTime,
              itemCount: (o.orderItems || []).reduce((s, i) => s + (i.quantity || 1), 0),
              items: (o.orderItems || []).map((i) => ({
                ean: i.ean,
                quantity: i.quantity,
                fulfilmentMethod: i.fulfilmentMethod,
                latestDeliveryDate: i.latestDeliveryDate,
              })),
            }));
            return {
              recordCount: rawOrders.length,
              data: {
                source: 'bol-retailer-api-v10',
                mode: 'live',
                fulfilmentMethod,
                openOrderCount: rawOrders.length,
                orders: rawOrders,
              },
            };
          }

          const filtered = SANDBOX_OPEN_ORDERS.filter(
            (o) => fulfilmentMethod === 'ALL' || o.fulfilmentMethod === fulfilmentMethod
          ).slice(0, limit);

          const totalValueEur = Number(
            filtered.reduce((sum, o) => sum + o.totalValueEur, 0).toFixed(2)
          );
          const urgentShipToday = filtered.filter((o) => o.slaRisk === 'HIGH_SHIP_TODAY').length;

          return {
            recordCount: filtered.length,
            data: {
              source: 'bol-retailer-api-v10',
              mode: 'sandbox',
              fulfilmentMethod,
              summary: {
                openOrderCount: filtered.length,
                urgentShipTodayCount: urgentShipToday,
                totalOpenValueEur: totalValueEur,
                currency: 'EUR',
              },
              orders: filtered,
            },
          };
        },
      },

      {
        name: 'bol_get_returns_analysis',
        title: 'Bol.com Retourenanalyse & Margedruk',
        description:
          'Analyseert Bol.com retouren over een gekozen periode: belangrijkste retourredenen, probleem-SKU’s, totale retourkosten in EUR en concrete verbeteracties.',
        inputSchema: {
          days: z
            .number()
            .int()
            .min(7)
            .max(90)
            .optional()
            .default(30)
            .describe('Aantal dagen terugkijken (7 t/m 90 dagen, standaard 30).'),
          handled: z
            .enum(['ALL', 'OPEN', 'HANDLED'])
            .optional()
            .default('ALL')
            .describe('Filter op verwerkingsstatus van retouren.'),
        },
        async execute({ days = 30, handled = 'ALL' }) {
          if (mode === 'live') {
            const queries = [];
            if (handled === 'ALL' || handled === 'OPEN') {
              queries.push(bolFetch('/returns', { handled: 'false', page: 1 }));
            }
            if (handled === 'ALL' || handled === 'HANDLED') {
              queries.push(bolFetch('/returns', { handled: 'true', page: 1 }));
            }
            const responses = await Promise.all(queries);
            const cutoffMs = Date.now() - days * 86_400_000;
            const returns = responses
              .flatMap((r) => r.returns || [])
              .filter((r) => new Date(r.registrationDateTime).getTime() >= cutoffMs);

            const byReason = {};
            for (const ret of returns) {
              for (const item of ret.returnItems || []) {
                const reason = item.returnReason?.mainReason || 'ONBEKEND';
                byReason[reason] = (byReason[reason] || 0) + (item.quantity || 1);
              }
            }

            return {
              recordCount: returns.length,
              data: {
                source: 'bol-retailer-api-v10',
                mode: 'live',
                periodDays: days,
                totalReturns: returns.length,
                reasonBreakdown: byReason,
                returns: returns.slice(0, 30).map((r) => ({
                  returnId: r.returnId,
                  registrationDateTime: r.registrationDateTime,
                  fulfilmentMethod: r.fulfilmentMethod,
                  itemCount: (r.returnItems || []).length,
                })),
              },
            };
          }

          const filtered = SANDBOX_RETURNS.filter((r) => {
            if (r.daysAgo > days) return false;
            if (handled === 'OPEN') return !r.handled;
            if (handled === 'HANDLED') return r.handled;
            return true;
          });

          const totalReturnedValueEur = Number(
            filtered.reduce((s, r) => s + r.valueEur, 0).toFixed(2)
          );
          const totalLogisticsLossEur = Number(
            filtered.reduce((s, r) => s + r.returnCostEur, 0).toFixed(2)
          );
          const openUnhandledCount = filtered.filter((r) => !r.handled).length;

          const reasonMap = new Map();
          const skuMap = new Map();
          for (const r of filtered) {
            reasonMap.set(r.mainReason, (reasonMap.get(r.mainReason) || 0) + r.quantity);
            const prev = skuMap.get(r.sku) || {
              sku: r.sku,
              title: r.title,
              returnUnits: 0,
              returnedValueEur: 0,
              logisticsLossEur: 0,
            };
            prev.returnUnits += r.quantity;
            prev.returnedValueEur = Number((prev.returnedValueEur + r.valueEur).toFixed(2));
            prev.logisticsLossEur = Number((prev.logisticsLossEur + r.returnCostEur).toFixed(2));
            skuMap.set(r.sku, prev);
          }

          const topProblemSkus = [...skuMap.values()].sort(
            (a, b) => b.returnedValueEur - a.returnedValueEur
          );

          return {
            recordCount: filtered.length,
            data: {
              source: 'bol-retailer-api-v10',
              mode: 'sandbox',
              periodDays: days,
              handledFilter: handled,
              summary: {
                returnEventsCount: filtered.length,
                totalReturnedUnits: filtered.reduce((s, r) => s + r.quantity, 0),
                openUnhandledCount,
                totalReturnedValueEur,
                totalLogisticsLossEur,
                currency: 'EUR',
              },
              reasonBreakdown: Object.fromEntries(reasonMap),
              topProblemSkus,
              recommendedActionsNl: [
                'Voeg duidelijke maattabel (200x200 vs. 240x220) en daglichtfoto toe bij NH-LINNEN-240-ZAND om maat/kleur-retouren met ~40% te verlagen.',
                'Verstevig binnenverpakking rond armleuningen van NH-CHAIR-PRO-BLK (2x transportschade à €24,50 retourkosten per stuk).',
                'Zet OpenTherm-compatibiliteitscheck als 1e bullet in de producttitel van NH-THERMO-SMART-V2.',
              ],
              returns: filtered,
            },
          };
        },
      },

      {
        name: 'bol_get_low_stock_offers',
        title: 'Bol.com Lage Voorraad & Out-of-Stock Risico',
        description:
          'Detecteert Bol.com aanbiedingen met lage voorraad, berekent resterende verkoopdagen (days of cover) en geeft direct inkoopadvies tegen buy-box verlies.',
        inputSchema: {
          threshold: z
            .number()
            .int()
            .min(1)
            .max(100)
            .optional()
            .default(20)
            .describe('Voorraaddrempel waaronder een SKU als lage voorraad wordt gemarkeerd.'),
          includeFbb: z
            .boolean()
            .optional()
            .default(true)
            .describe('Neem FBB (Logistiek via bol) voorraad mee in het rapport.'),
        },
        async execute({ threshold = 20, includeFbb = true }) {
          if (mode === 'live') {
            const payload = await bolFetch('/inventory', {
              quantity: `0-${threshold}`,
              page: 1,
            });
            const items = (payload.inventory || []).map((item) => ({
              ean: item.ean,
              bsku: item.bsku,
              title: item.title,
              regularStock: item.regularStock,
              gradedStock: item.gradedStock,
            }));
            return {
              recordCount: items.length,
              data: {
                source: 'bol-retailer-api-v10',
                mode: 'live',
                threshold,
                lowStockCount: items.length,
                offers: items,
              },
            };
          }

          const offers = SANDBOX_INVENTORY.filter((item) => {
            if (!includeFbb && item.fulfilmentMethod === 'FBB') return false;
            return item.availableStock <= threshold;
          })
            .map((item) => {
              const daysOfCover = Number((item.availableStock / item.avgDailySales).toFixed(1));
              const stockoutBeforeRestock = daysOfCover < item.supplierLeadTimeDays;
              const recommendedOrderQty = Math.ceil(item.avgDailySales * 30 - item.availableStock);
              const revenueAtRisk14dEur = stockoutBeforeRestock
                ? Number(
                    (
                      Math.max(0, item.supplierLeadTimeDays - daysOfCover) *
                      item.avgDailySales *
                      item.unitPriceEur
                    ).toFixed(2)
                  )
                : 0;
              return {
                ...item,
                daysOfCover,
                stockoutBeforeRestock,
                recommendedOrderQty: Math.max(10, recommendedOrderQty),
                revenueAtRiskEur: revenueAtRisk14dEur,
              };
            })
            .sort((a, b) => a.daysOfCover - b.daysOfCover);

          return {
            recordCount: offers.length,
            data: {
              source: 'bol-retailer-api-v10',
              mode: 'sandbox',
              threshold,
              summary: {
                lowStockSkuCount: offers.length,
                criticalStockoutRiskCount: offers.filter((o) => o.stockoutBeforeRestock).length,
                totalRevenueAtRiskEur: Number(
                  offers.reduce((s, o) => s + o.revenueAtRiskEur, 0).toFixed(2)
                ),
                currency: 'EUR',
              },
              offers,
            },
          };
        },
      },
    ],
  };
}
