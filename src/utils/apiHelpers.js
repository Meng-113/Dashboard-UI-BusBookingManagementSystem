export function toArray(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.data?.items)) {
    return data.data.items;
  }

  if (Array.isArray(data?.rows)) {
    return data.rows;
  }

  return [];
}

export function getEntityId(entity) {
  return (
    entity?.id ??
    entity?._id ??
    entity?.booking_id ??
    entity?.user_id ??
    entity?.user_id ??
    entity?.schedule_id ??
    entity?.route_id ??
    entity?.bus_id ??
    entity?.location_id ??
    entity?.operator_id ??
    entity?.trip_id
  );
}

export function formatCellValue(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (Array.isArray(value)) {
    return value.join(", ");
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

export function parseSeatList(value) {
  if (Array.isArray(value)) {
    return value.map((seat) => Number(seat)).filter(Number.isFinite);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((seat) => Number(seat.trim()))
      .filter(Number.isFinite);
  }

  return [];
}
