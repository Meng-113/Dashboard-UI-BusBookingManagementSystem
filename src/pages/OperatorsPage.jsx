import EntityManager from "../components/EntityManager";
import { operatorsConfig } from "./crudConfigs";

function OperatorsPage() {
  return <EntityManager {...operatorsConfig} />;
}

export default OperatorsPage;
