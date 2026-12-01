import type { AdminAccount } from "@/types";

let mockAccount: AdminAccount = {
  id: "demo-operator",
  name: "Mulqi Khautsar",
  username: "demo-operator",
  role: "OPERATOR",
  isActive: true,
  buildingId: null,
};

export function getMockAccount(): AdminAccount {
  return mockAccount;
}

export function updateMockAccount(
  input: Partial<Pick<AdminAccount, "name" | "username">>,
): AdminAccount {
  mockAccount = { ...mockAccount, ...input };
  return mockAccount;
}
