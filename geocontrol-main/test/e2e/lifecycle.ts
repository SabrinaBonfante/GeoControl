import {
  initializeTestDataSource,
  closeTestDataSource
} from "@test/setup/test-datasource";
import { UserRepository } from "@repositories/UserRepository";
import { UserType } from "@models/UserType";
import { NetworkRepository } from "@repositories/NetworkRepository";

export const TEST_USERS = {
  admin: { username: "admin", password: "adminpass", type: UserType.Admin },
  operator: {
    username: "operator",
    password: "operatorpass",
    type: UserType.Operator
  },
  viewer: { username: "viewer", password: "viewerpass", type: UserType.Viewer }
};

export const TEST_NETWORKS = {
  network1: {
    id: "NET01",
    name: "Network 1",
    description: "Test network 1"
  },
  network2: {
    id: "NET02",
    name: "Network 2",
    description: "Test network 2"
  },
  network3: {
    id: "network3",
    name: "Network 3"
  }

}

export async function beforeAllE2e() {
  await initializeTestDataSource();
  const repo = new UserRepository();
  await repo.createUser(
    TEST_USERS.admin.username,
    TEST_USERS.admin.password,
    TEST_USERS.admin.type
  );
  await repo.createUser(
    TEST_USERS.operator.username,
    TEST_USERS.operator.password,
    TEST_USERS.operator.type
  );
  await repo.createUser(
    TEST_USERS.viewer.username,
    TEST_USERS.viewer.password,
    TEST_USERS.viewer.type
  );

  // test networks
  const repoNetwork = new NetworkRepository();
  await repoNetwork.createNetwork(
    TEST_NETWORKS.network1.id,
    TEST_NETWORKS.network1.name,
    TEST_NETWORKS.network1.description
  );
  await repoNetwork.createNetwork(
    TEST_NETWORKS.network2.id,
    TEST_NETWORKS.network2.name,
    TEST_NETWORKS.network2.description
  );
  await repoNetwork.createNetwork(
    TEST_NETWORKS.network3.id,
    TEST_NETWORKS.network3.name
  );

}
export async function afterAllE2e() {
  await closeTestDataSource();
}
