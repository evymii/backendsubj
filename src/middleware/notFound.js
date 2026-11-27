// Ямар ч route таараагүй үед
export function notFound(req, res) {
  res.status(404).json({ message: "Хаяг олдсонгүй" });
}
