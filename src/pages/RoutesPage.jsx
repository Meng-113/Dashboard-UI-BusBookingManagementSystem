import EntityManager from "../components/EntityManager";
import { routesConfig } from "./crudConfigs";

function RoutesPage() {
  return <EntityManager {...routesConfig} />;
}

export default RoutesPage;
