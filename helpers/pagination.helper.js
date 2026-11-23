// Tinh thong tin phan trang tu query ?page=
module.exports = (query, total, limit = 10) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  let page = parseInt(query.page);
  if(!page || page < 1) page = 1;
  if(page > totalPages) page = totalPages;
  return {
    page: page,
    limit: limit,
    skip: (page - 1) * limit,
    total: total,
    totalPages: totalPages,
  };
}
