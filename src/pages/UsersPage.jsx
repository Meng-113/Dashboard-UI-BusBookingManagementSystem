import EntityManager from "../components/EntityManager";
import { usersConfig } from "./crudConfigs";

function UsersPage() {
  return <EntityManager {...usersConfig} />;
}

export default UsersPage;
