import type { WPClient } from '../wp-client.js';

export function woocommerceTools(client: WPClient) {
  return [
    {
      name: 'wp_woocommerce_status',
      description: 'Check if WooCommerce is installed and active. Returns store details: currency, address, product/order counts, and enabled features.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/woocommerce/status');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_get_settings',
      description: 'Get WooCommerce settings by group. Available groups: "general" (store address, currency), "products" (weights, stock), "shipping", "checkout" (guest checkout, etc.), "emails".',
      inputSchema: {
        type: 'object' as const,
        properties: {
          group: { type: 'string', description: 'Settings group: "general", "products", "shipping", "checkout", "emails". Omit to get all.' },
        },
      },
      handler: async (args: { group?: string }) => {
        const params: Record<string, string> = {};
        if (args.group) params.group = args.group;
        const data = await client.get('/woocommerce/settings', params);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_update_settings',
      description: 'Update WooCommerce settings. Provide key-value pairs of woocommerce_ prefixed options. For example: {"woocommerce_currency": "EUR", "woocommerce_default_country": "FR"}.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          settings: {
            type: 'object',
            description: 'WooCommerce settings as key-value pairs. Keys must start with "woocommerce_".',
          },
        },
        required: ['settings'],
      },
      handler: async (args: { settings: Record<string, unknown> }) => {
        const data = await client.post('/woocommerce/settings', { settings: args.settings });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_list_orders',
      description: 'List WooCommerce orders with customer info, totals, and status. Supports filtering by status and pagination.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          status: { type: 'string', description: 'Filter by status: "pending", "processing", "on-hold", "completed", "cancelled", "refunded", "failed"' },
          per_page: { type: 'number', description: 'Items per page (default: 20)' },
          page: { type: 'number', description: 'Page number (default: 1)' },
        },
      },
      handler: async (args: Record<string, unknown>) => {
        const params: Record<string, string> = {};
        for (const [key, value] of Object.entries(args)) {
          if (value !== undefined) params[key] = String(value);
        }
        const data = await client.get('/woocommerce/orders', params);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_get_order',
      description: 'Get full details of a single WooCommerce order including line items, billing/shipping addresses, and payment info.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'Order ID' },
        },
        required: ['id'],
      },
      handler: async (args: { id: number }) => {
        const data = await client.get(`/woocommerce/orders/${args.id}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_list_coupons',
      description: 'List all WooCommerce coupons with their discount types, amounts, and usage stats.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          per_page: { type: 'number', description: 'Items per page (default: 20)' },
        },
      },
      handler: async (args: { per_page?: number }) => {
        const params: Record<string, string> = {};
        if (args.per_page) params.per_page = args.per_page.toString();
        const data = await client.get('/woocommerce/coupons', params);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_create_coupon',
      description: 'Create a new WooCommerce coupon with discount rules.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          code: { type: 'string', description: 'Coupon code (e.g. "SUMMER2024")' },
          discount_type: { type: 'string', description: '"percent" (default), "fixed_cart", or "fixed_product"' },
          amount: { type: 'number', description: 'Discount amount (percentage or fixed amount)' },
          usage_limit: { type: 'number', description: 'Maximum number of times this coupon can be used' },
          expiry_date: { type: 'string', description: 'Expiry date (YYYY-MM-DD)' },
          free_shipping: { type: 'boolean', description: 'Grant free shipping (default: false)' },
          minimum_amount: { type: 'number', description: 'Minimum cart total required' },
          maximum_amount: { type: 'number', description: 'Maximum cart total allowed' },
          individual_use: { type: 'boolean', description: 'Cannot be combined with other coupons' },
          product_ids: { type: 'array', items: { type: 'number' }, description: 'Restrict to specific product IDs' },
        },
        required: ['code', 'amount'],
      },
      handler: async (args: Record<string, unknown>) => {
        const data = await client.post('/woocommerce/coupons', args);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_stats',
      description: 'Get WooCommerce sales statistics for a given period: total revenue, order count, average order value, and customer count.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          period: { type: 'string', description: '"week", "month" (default), or "year"' },
        },
      },
      handler: async (args: { period?: string }) => {
        const params: Record<string, string> = {};
        if (args.period) params.period = args.period;
        const data = await client.get('/woocommerce/stats', params);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_shipping_zones',
      description: 'List WooCommerce shipping zones with their configured shipping methods.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/woocommerce/shipping-zones');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_payment_gateways',
      description: 'List all available WooCommerce payment gateways with their enabled/disabled status.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/woocommerce/payment-gateways');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_update_payment_gateway',
      description: 'Enable/disable or configure a WooCommerce payment gateway.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'string', description: 'Gateway ID (e.g. "bacs", "cheque", "cod", "paypal", "stripe")' },
          enabled: { type: 'boolean', description: 'Enable or disable the gateway' },
          title: { type: 'string', description: 'Customer-facing title' },
          description: { type: 'string', description: 'Customer-facing description' },
          options: { type: 'object', description: 'Additional gateway-specific options' },
        },
        required: ['id'],
      },
      handler: async (args: Record<string, unknown>) => {
        const data = await client.post('/woocommerce/payment-gateways', args);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_list_tax_rates',
      description: 'List all WooCommerce tax rates configured on the site.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/woocommerce/tax-rates');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_woocommerce_create_tax_rate',
      description: 'Create a new WooCommerce tax rate for a specific country/state.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          country: { type: 'string', description: 'Country code (e.g. "FR", "US", "GB")' },
          state: { type: 'string', description: 'State/province code (optional)' },
          rate: { type: 'string', description: 'Tax rate percentage (e.g. "20.0000" for 20%)' },
          name: { type: 'string', description: 'Tax rate name (e.g. "TVA", "VAT", "Sales Tax")' },
          shipping: { type: 'number', description: 'Apply to shipping? 1=yes, 0=no (default: 1)' },
          postcodes: { type: 'string', description: 'Semicolon-separated postcodes (optional)' },
          cities: { type: 'string', description: 'Semicolon-separated cities (optional)' },
        },
        required: ['country', 'rate', 'name'],
      },
      handler: async (args: Record<string, unknown>) => {
        const data = await client.post('/woocommerce/tax-rates', args);
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
