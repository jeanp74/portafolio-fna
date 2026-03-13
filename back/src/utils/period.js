export function getPeriodBounds(frecuencia) {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);

  if (frecuencia === 'semanal') {
    const day = now.getDay() || 7;
    start.setDate(now.getDate() - day + 1);
    start.setHours(0, 0, 0, 0);
    end.setDate(start.getDate() + 7);
    end.setHours(0, 0, 0, 0);
    return { start, end };
  }

  if (frecuencia === 'quincenal') {
    const isFirstHalf = now.getDate() <= 15;
    start.setDate(isFirstHalf ? 1 : 16);
    start.setHours(0, 0, 0, 0);
    end.setMonth(now.getMonth() + (isFirstHalf ? 0 : 1));
    end.setDate(isFirstHalf ? 16 : 1);
    end.setHours(0, 0, 0, 0);
    return { start, end };
  }

  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  end.setMonth(now.getMonth() + 1);
  end.setDate(1);
  end.setHours(0, 0, 0, 0);
  return { start, end };
}

export function getPeriodLabel(frecuencia) {
  if (frecuencia === 'semanal') {
    return 'semanal';
  }

  if (frecuencia === 'quincenal') {
    return 'quincenal';
  }

  return 'mensual';
}
