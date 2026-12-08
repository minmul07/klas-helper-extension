const fittedTables = new WeakSet<HTMLTableElement>();

export function fitTimetableRows(table: HTMLTableElement) {
  if (fittedTables.has(table)) {
    return;
  }

  fittedTables.add(table);
  table.classList.add('klas-helper-timetable');

  let pending = false;
  const queueLayout = () => {
    if (pending) {
      return;
    }

    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      layoutRows(table);
    });
  };

  let width = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width !== width) {
      width = entry.contentRect.width;
      queueLayout();
    }
  }).observe(table);
  new MutationObserver(queueLayout).observe(table, {
    childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'],
  });
  void document.fonts.ready.then(queueLayout);
  queueLayout();
}

function layoutRows(table: HTMLTableElement) {
  if (table.getBoundingClientRect().width === 0) {
    return;
  }

  const rows = Array.from(table.rows);
  const lessons = rows.flatMap((row, index) => {
    row.style.removeProperty('--kh-period-height');
    return Array.from(row.querySelectorAll<HTMLDivElement>('td > div[class*="lessontime"]'), (element) => {
      element.style.removeProperty('--kh-lesson-height');
      const periods = Number(element.className.match(/\blessontime(\d+)\b/)?.[1]) || 1;
      return { element, start: index, end: Math.min(index + periods - 1, rows.length - 1) };
    });
  });

  const minimums = rows.map((row) => row.getBoundingClientRect().height);
  const heights = [...minimums];
  // Extend the last occupied period if the text exceeds the combined row height.
  for (const { element, start, end } of lessons) {
    const contentHeight = element.getBoundingClientRect().bottom - rows[start].getBoundingClientRect().top;
    const available = heights.slice(start, end + 1).reduce((sum, height) => sum + height, 0);
    heights[end] += Math.max(0, Math.ceil(contentHeight - available));
  }

  rows.forEach((row, index) => {
    if (heights[index] > minimums[index]) {
      row.style.setProperty('--kh-period-height', `${heights[index]}px`);
    }
  });

  const bottoms = rows.map((row) => row.getBoundingClientRect().bottom);
  const tops = lessons.map(({ element }) => element.getBoundingClientRect().top);
  lessons.forEach(({ element, end }, index) => {
    element.style.setProperty('--kh-lesson-height', `${bottoms[end] - tops[index]}px`);
  });
}
