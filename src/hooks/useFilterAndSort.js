import { useMemo } from 'react';

export const useFilterAndSort = (items, filters) => {
  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];
    const { priority, assignee, searchKeyword, sortBy } = filters || {};

    // 1. Search Query filtering
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      result = result.filter(
        (item) =>
          item.title?.toLowerCase().includes(keyword) ||
          item.description?.toLowerCase().includes(keyword)
      );
    }

    // 2. Priority filtering
    if (priority && priority !== 'All') {
      result = result.filter((item) => item.priority === priority);
    }

    // 3. Assignee filtering
    if (assignee && assignee !== 'All') {
      result = result.filter((item) => item.assigneeId === assignee);
    }

    // 4. Sorting logic
    if (sortBy) {
      result.sort((a, b) => {
        if (sortBy === 'dueDate') {
          return new Date(a.dueDate || 0) - new Date(b.dueDate || 0);
        }
        if (sortBy === 'priority') {
          const priorityWeights = { High: 3, Medium: 2, Low: 1 };
          return (priorityWeights[b.priority] || 0) - (priorityWeights[a.priority] || 0);
        }
        return 0;
      });
    }

    return result;
  }, [items, filters]);

  return filteredAndSortedItems;
};
export default useFilterAndSort;
