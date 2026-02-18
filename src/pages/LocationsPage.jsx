import EntityManager from "../components/EntityManager";
import { locationsConfig } from "./crudConfigs";

function LocationsPage() {
  return <EntityManager {...locationsConfig} />;
}

export default LocationsPage;
