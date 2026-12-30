export const mockManufacturersCatalog = [
   {
      id: '6714f2a1c4d5e6f7a8b9c0d1',
      company_name: 'ТОО «KazSteel Production»',
      company_bin: '123456789012',
   },
   {
      id: '6714f2a1c4d5e6f7a8b9c0d2',
      company_name: 'ТОО «Алматы Агро Фуд»',
      company_bin: '123456789013',
   },
   {
      id: '6714f2a1c4d5e6f7a8b9c0d3',
      company_name: 'ТОО «Astana Build Materials»',
      company_bin: '123456789014',
   },
   {
      id: '6714f2a1c4d5e6f7a8b9c0d4',
      company_name: 'ТОО «Caspian Oil Chemicals»',
      company_bin: '123456789015',
   },
   {
      id: '6714f2a1c4d5e6f7a8b9c0d5',
      company_name: 'ТОО «Shymkent Textile»',
      company_bin: '123456789016',
   },
   {
      id: '6714f2a1c4d5e6f7a8b9c0d6',
      company_name: 'ТОО «Pavlodar Plastic Group»',
      company_bin: '123456789017',
   },
   {
      id: '6714f2a1c4d5e6f7a8b9c0d7',
      company_name: 'ТОО «Kostanay Grain»',
      company_bin: '123456789018',
   },
   {
      id: '6714f2a1c4d5e6f7a8b9c0d8',
      company_name: 'ТОО «Aktobe Machinery»',
      company_bin: '123456789019',
   },
];

/**
 * Собирает links заказчика начального.
 *
 * @returns {*}
 */
function buildInitialCustomerLinks() {
   const links = new Map();

   mockManufacturersCatalog.slice(0, 5).forEach((manufacturer, index) => {
      const linkedAt = new Date(2025, 8, 2 + index * 4, 11, 20 + index);

      links.set(manufacturer.id, linkedAt.toISOString());
   });

   return links;
}

/**
 * Собирает links заказа начального.
 *
 * @returns {*}
 */
function buildInitialLeadLinks() {
   const links = new Map();
   const linkedManufacturers = Array.from(buildInitialCustomerLinks().keys());

   for (let index = 0; index < 60; index += 3) {
      const manufacturerId =
         linkedManufacturers[(index / 3) % linkedManufacturers.length];

      links.set(`mock-lead-${index + 1}`, manufacturerId);
   }

   return links;
}

export const mockCustomerManufacturerLinks = buildInitialCustomerLinks();

export const mockLeadManufacturerLinks = buildInitialLeadLinks();
