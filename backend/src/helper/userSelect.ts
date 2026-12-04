export const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  photo: true,
  role: true,
  clients: true,
  createdAt: true,
  updatedAt: true,
};

export const selectInvoice = {
  select: {
    user: {
      select: {
        id: true,
        name: true,
        email: true,
      },
    },
    total: true,
    paidAt: true,
    id: true,
    slug: true,
    businessSnapshot: true,
    clientSnapshot: true,
  },
};
