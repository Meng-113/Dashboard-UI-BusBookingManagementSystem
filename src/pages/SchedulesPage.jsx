import EntityManager from "../components/EntityManager";
import { schedulesConfig } from "./crudConfigs";

function SchedulesPage() {
  return <EntityManager {...schedulesConfig} />;
}

export default SchedulesPage;
