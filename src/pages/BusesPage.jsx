import EntityManager from "../components/EntityManager";
import { busesConfig } from "./crudConfigs";

function BusesPage() {
  return <EntityManager {...busesConfig} />;
}

export default BusesPage;
