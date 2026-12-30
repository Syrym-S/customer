import { cloneElement, useEffect, useRef, useState } from 'react';
// React: cloneElement, useEffect, useRef, useState — локальное состояние, эффекты и
//    мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   Box,
   Paper,
   Table,
   TableBody,
   TableCell,
   TableContainer,
   TableHead,
   TableRow,
} from '@mui/material';
// MUI: Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow —
//    готовые элементы вёрстки

import { SearchHistoryField } from '../../../shared/ui/SearchHistoryField';
// SearchHistoryField — дочерний компонент
import { searchHistoryBuckets } from '../../../shared/lib/search-history.storage';
// searchHistoryBuckets — из search-history.storage
import { TnvedRow } from './TnvedRow';
// TnvedRow — дочерний компонент
import { LeadsPagination } from '../../customer-leads/ui/LeadsPagination';
// LeadsPagination — дочерний компонент
import { TableRowsSkeleton } from '../../../shared/ui/skeletons/TableRowsSkeleton';
// TableRowsSkeleton — дочерний компонент
import { fetchTnvedCatalog } from '../api/tnved.repository';
// fetchTnvedCatalog — запросы к API
import { mergeTnvedTrees } from '../model/tnved-tree.helpers';
// mergeTnvedTrees — из tnved-tree.helpers

const PAGE_SIZE = 100;

/**
 * Вспомогательная функция: запроса matches node.
 *
 * @param {*} node
 * @param {string} normalizedQuery
 * @returns {boolean}
 */
function nodeMatchesQuery(node, normalizedQuery) {
   const codeMatches = node.code && node.code.toLowerCase().startsWith(normalizedQuery);
   const nameMatches = node.name.toLowerCase().includes(normalizedQuery);

   return Boolean(codeMatches || nameMatches);
}

/**
 * Отрисовывает rows node.
 *
 * @param {object} options
 * @returns {*}
 */
function renderNodeRows({ nodes, level, normalizedQuery }) {
   const rows = [];

   nodes.forEach((node) => {
      const hasChildren = Array.isArray(node.children) && node.children.length > 0;
      const isHighlighted =
         normalizedQuery.length > 0 && nodeMatchesQuery(node, normalizedQuery);

      rows.push(
         <TnvedRow
            key={`${level}:${node.id}`}
            node={node}
            level={level}
            isHighlighted={isHighlighted}
         />,
      );

      if (hasChildren) {
         rows.push(
            ...renderNodeRows({
               nodes: node.children,
               level: level + 1,
               normalizedQuery,
            }),
         );
      }
   });

   return rows;
}

/**
 * Таблица ТН ВЭД.
 * @returns {JSX.Element}
 */
export function TnvedTable() {
   const { t } = useTranslation();

   const [searchInput, setSearchInput] = useState('');
   const [appliedQuery, setAppliedQuery] = useState('');
   const [page, setPage] = useState(1);
   const [results, setResults] = useState([]);
   const [count, setCount] = useState(0);
   const [isLoading, setIsLoading] = useState(false);

   useEffect(() => {
      const timeoutId = window.setTimeout(() => {
         setAppliedQuery(searchInput.trim());
         setPage(1);
      }, 300);

      return () => {
         window.clearTimeout(timeoutId);
      };
   }, [searchInput]);

   const previousQueryRef = useRef(appliedQuery);

   useEffect(() => {
      let isCancelled = false;

      async function loadCatalog() {
         try {
            setIsLoading(true);

            const response = await fetchTnvedCatalog({
               q: appliedQuery || undefined,
               page,
               perPage: PAGE_SIZE,
            });

            if (isCancelled) {
               return;
            }

            const isNewQuery = previousQueryRef.current !== appliedQuery;
            previousQueryRef.current = appliedQuery;

            setResults((previousResults) =>
               isNewQuery
                  ? response.results
                  : mergeTnvedTrees(previousResults, response.results),
            );
            setCount(response.count);
         } finally {
            if (!isCancelled) {
               setIsLoading(false);
            }
         }
      }

      loadCatalog();

      return () => {
         isCancelled = true;
      };
   }, [appliedQuery, page]);

   const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE));
   const normalizedQuery = appliedQuery.trim().toLowerCase();

   const rows = renderNodeRows({
      nodes: results,
      level: 0,
      normalizedQuery,
   }).map((row, index) => cloneElement(row, { isOdd: index % 2 === 1 }));

   return (
      <Box sx={{ display: 'grid', gap: 2 }}>
         <SearchHistoryField
            bucket={searchHistoryBuckets.TNVED_SEARCH}
            value={searchInput}
            onChange={setSearchInput}
            placeholder={t("tnved.searchPlaceholder")}
            fullWidth
         />

         <Paper sx={{ overflow: 'hidden' }}>
            <TableContainer sx={{ maxHeight: '65vh' }}>
               <Table stickyHeader size="small">
                  <TableHead>
                     <TableRow>
                        <TableCell sx={{ width: 140 }}>{t("tnved.code")}</TableCell>
                        <TableCell>{t("common.fields.title")}</TableCell>
                     </TableRow>
                  </TableHead>

                  <TableBody>
                     {/* Это обычная MUI-таблица, а не DataGrid, поэтому
                         скелетон-строки рисуются явно, по ширине двух
                         колонок. */}
                     {isLoading ? (
                        <TableRowsSkeleton columnWidths={[100, '70%']} />
                     ) : rows.length ? (
                        rows
                     ) : (
                        <TableRow>
                           <TableCell colSpan={2} align="center" sx={{ py: 4 }}>
                              {t("common.empty.nothingFound")}
                           </TableCell>
                        </TableRow>
                     )}
                  </TableBody>
               </Table>
            </TableContainer>
         </Paper>

         <LeadsPagination
            page={page}
            count={pageCount}
            onChange={(_, nextPage) => setPage(nextPage)}
         />
      </Box>
   );
}
