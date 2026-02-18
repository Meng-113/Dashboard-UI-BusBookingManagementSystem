export const routesConfig = {
  title: "Routes",
  endpoint: "/routes",
  description: "Create and maintain bus routes.",
  fields: [
    { name: "origin_location_id", label: "Origin Location ID", type: "number", required: true, placeholder: "1" },
    { name: "destination_location_id", label: "Destination Location ID", type: "number", required: true, placeholder: "2" },
    { name: "distance_km", label: "Distance (KM)", type: "number", placeholder: "300" },
  ],
};

export const schedulesConfig = {
  title: "Schedules",
  endpoint: "/schedules",
  description: "Manage departure and arrival schedules.",
  fields: [
    { name: "bus_id", label: "Bus ID", type: "number", required: true, placeholder: "1" },
    { name: "route_id", label: "Route ID", type: "number", required: true, placeholder: "1" },
    { name: "departure_datetime", label: "Departure", type: "datetime-local", required: true },
    { name: "arrival_datetime", label: "Arrival", type: "datetime-local", required: true },
    { name: "price", label: "Price", type: "number", required: true, placeholder: "25" },
    { name: "available_seats", label: "Available Seats", type: "number", required: true, placeholder: "40" },
    { name: "status", label: "Status", required: true, placeholder: "active / inactive" },
  ],
};

export const busesConfig = {
  title: "Buses",
  endpoint: "/buses",
  description: "Manage bus fleet details.",
  fields: [
    { name: "operator_id", label: "Operator ID", type: "number", required: true, placeholder: "1" },
    { name: "bus_name", label: "Bus Name", required: true, placeholder: "Executive Coach" },
    { name: "bus_type", label: "Bus Type", required: true, placeholder: "formal / informal" },
    { name: "capacity", label: "Capacity", type: "number", required: true, defaultValue: 40 },
    { name: "description", label: "Description", placeholder: "Optional description" },
  ],
};

export const locationsConfig = {
  title: "Locations",
  endpoint: "/locations",
  description: "Create and edit pickup/dropoff points.",
  fields: [
    { name: "name", label: "Location Name", required: true, placeholder: "Terminal A" },
    { name: "province", label: "Province", required: true, placeholder: "West Java" },
    { name: "map_url", label: "Map URL", required: true, placeholder: "https://maps.google.com/..." },
  ],
};

export const operatorsConfig = {
  title: "Operators",
  endpoint: "/operators",
  description: "Manage operator profiles.",
  fields: [
    { name: "operator_name", label: "Operator Name", required: true, placeholder: "Express Lines" },
    { name: "operator_type", label: "Operator Type", required: true, placeholder: "Company" },
    { name: "contact_phone", label: "Contact Phone", required: true, placeholder: "081234567890" },
  ],
};

export const usersConfig = {
  title: "Users",
  endpoint: "/users",
  description: "Manage admin and customer users.",
  fields: [
    { name: "full_name", label: "Full Name", required: true, placeholder: "Full Name" },
    { name: "email", label: "Email", type: "email", required: true, placeholder: "user@email.com" },
    { name: "phone", label: "Phone", required: true, placeholder: "0812345678" },
    { name: "password", label: "Password", type: "password", required: true, placeholder: "******", createOnly: true },
    { name: "role", label: "Role", required: true, placeholder: "admin / customer" },
  ],
};

export const tripsConfig = {
  title: "Trips",
  endpoint: "/trips/search?origin_id=1&destination_id=2&date=2026-02-18",
  description: "List trips using search endpoint (requires query params).",
  fields: [
    { name: "operator_id", label: "Operator ID", type: "number", placeholder: "1" },
    { name: "bus_type", label: "Bus Type", placeholder: "formal / informal" },
    { name: "min_price", label: "Min Price", type: "number", placeholder: "5" },
    { name: "max_price", label: "Max Price", type: "number", placeholder: "50" },
  ],
};

export const settingsConfig = {
  title: "Settings",
  endpoint: "/settings",
  description: "Store system-level booking settings.",
  fields: [
    { name: "key", label: "Key", required: true, placeholder: "currency" },
    { name: "value", label: "Value", required: true, placeholder: "USD" },
    { name: "category", label: "Category", placeholder: "general" },
    { name: "notes", label: "Notes", placeholder: "Optional notes" },
  ],
};
