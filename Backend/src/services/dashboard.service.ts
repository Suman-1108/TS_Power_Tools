import { Brand, Category, Enquiry, Product } from '../models';
import { serializeProduct } from '../utils/serializers';

export async function fetchDashboardOverview() {
  const [
    totalProducts,
    activeProducts,
    totalCategories,
    totalBrands,
    totalEnquiries,
    newEnquiries,
    recentEnquiries,
    recentProducts,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ status: 'active' }),
    Category.countDocuments(),
    Brand.countDocuments(),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'New' }),
    Enquiry.find().sort({ createdAt: -1 }).limit(6),
    Product.find()
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  return {
    stats: {
      totalProducts,
      activeProducts,
      totalCategories,
      totalBrands,
      totalEnquiries,
      newEnquiries,
    },
    recentEnquiries: recentEnquiries.map((e) => e.toJSON()),
    recentProducts: recentProducts.map(serializeProduct),
  };
}
