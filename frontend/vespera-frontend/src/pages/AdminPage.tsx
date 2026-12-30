import {
  AlertTriangle,
  Edit3,
  ImagePlus,
  ListPlus,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { useAuth } from '../hooks/useAuth';
import { useStore } from '../hooks/useStore';
import { useToast } from '../hooks/useToast';
import { AdminLayout } from '../layouts/AdminLayout';
import type { AdminTabKey } from '../layouts/AdminLayout';
import {
  addProductImage,
  addProductSpecification,
  cancelOrder,
  createBrand,
  createCategory,
  createCoupon,
  createProduct,
  deleteBrand,
  deleteCategory,
  deleteCoupon,
  deleteProduct,
  deleteProductImage,
  deleteProductSpecification,
  deleteUser,
  fetchAllOrders,
  fetchAllUsers,
  fetchBrands,
  fetchCategories,
  fetchCoupons,
  fetchOrderById,
  fetchProductById,
  fetchProducts,
  getApiErrorMessage,
  updateBrand,
  updateCategory,
  updateProduct,
  updateProductStock,
  updateUser,
} from '../services/api';
import type {
  Brand,
  Category,
  Coupon,
  Order,
  Product,
  ProductPayload,
  UserResponse,
  UserRole,
} from '../types';
import { formatDateShort, formatINR } from '../utils/formatters';

export function AdminPage() {
  const { user, isAdmin } = useAuth();
  const { refreshCatalogMeta } = useStore();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTabKey>('overview');
  const [isLoading, setIsLoading] = useState(true);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserResponse[]>([]);

  // Product Form Modal
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [productForm, setProductForm] = useState<ProductPayload>({
    productName: '',
    description: '',
    basePrice: 0,
    discountPercentage: 0,
    quantity: 10,
    imageUrl: '/images/product-carafe.jpg',
    categoryId: 1,
    brandId: 1,
    productStatus: 'IN_STOCK',
  });
  const [stockDrafts, setStockDrafts] = useState<Record<number, number>>({});

  // Product Assets (Images & Specs) Modal
  const [assetModalProduct, setAssetModalProduct] = useState<Product | null>(null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImagePrimary, setNewImagePrimary] = useState(false);
  const [newSpecKey, setNewSpecKey] = useState('');
  const [newSpecValue, setNewSpecValue] = useState('');

  // Category Form
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    categoryName: '',
    description: '',
    imageUrl: '/images/product-carafe.jpg',
  });

  // Brand Form
  const [editingBrandId, setEditingBrandId] = useState<number | null>(null);
  const [brandForm, setBrandForm] = useState({
    brandName: '',
    logoUrl: '/images/hero-inset.jpg',
  });

  // Coupon Form
  const [couponForm, setCouponForm] = useState({
    code: '',
    discountPercentage: 10,
    maxDiscountAmount: 1000,
    minOrderAmount: 1500,
    expiryDate: '2027-12-31',
    active: true,
  });

  // Order Filter & Detail
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<Order | null>(null);

  // User Edit
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [userForm, setUserForm] = useState<{
    fullName: string;
    email: string;
    phoneNumber: string;
    role: UserRole;
  }>({
    fullName: '',
    email: '',
    phoneNumber: '',
    role: 'CUSTOMER',
  });

  const loadAllAdminData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [prodRes, catRes, brandRes] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchBrands(),
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
      setBrands(brandRes.data);

      const drafts: Record<number, number> = {};
      prodRes.data.forEach((p) => {
        drafts[p.productId] = p.quantity;
      });
      setStockDrafts(drafts);

      // Load protected/admin lists independently so one offline/restricted endpoint doesn't wipe others
      const [couponRes, orderRes, userRes] = await Promise.allSettled([
        fetchCoupons(),
        fetchAllOrders(),
        fetchAllUsers(),
      ]);
      if (couponRes.status === 'fulfilled') setCoupons(couponRes.value);
      if (orderRes.status === 'fulfilled') setOrders(orderRes.value);
      if (userRes.status === 'fulfilled') setUsers(userRes.value);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Error loading admin data.'), 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    Promise.all([fetchProducts(), fetchCategories(), fetchBrands()])
      .then(async ([prodRes, catRes, brandRes]) => {
        if (!active) return;
        setProducts(prodRes.data);
        setCategories(catRes.data);
        setBrands(brandRes.data);

        const drafts: Record<number, number> = {};
        prodRes.data.forEach((p) => {
          drafts[p.productId] = p.quantity;
        });
        setStockDrafts(drafts);

        const [couponRes, orderRes, userRes] = await Promise.allSettled([
          fetchCoupons(),
          fetchAllOrders(),
          fetchAllUsers(),
        ]);
        if (!active) return;
        if (couponRes.status === 'fulfilled') setCoupons(couponRes.value);
        if (orderRes.status === 'fulfilled') setOrders(orderRes.value);
        if (userRes.status === 'fulfilled') setUsers(userRes.value);
      })
      .catch((err) => {
        if (!active) return;
        showToast(getApiErrorMessage(err, 'Error loading admin data.'), 'error');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdmin, showToast]);

  const kpis = useMemo(() => {
    const lowStock = products.filter((p) => p.quantity <= 5);
    const revenue = orders
      .filter((o) => o.orderStatus !== 'CANCELLED')
      .reduce((sum, o) => sum + o.finalAmount, 0);
    return {
      totalProducts: products.length,
      lowStockCount: lowStock.length,
      lowStockList: lowStock,
      totalOrders: orders.length,
      totalRevenue: revenue,
      totalUsers: users.length,
    };
  }, [products, orders, users]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'ALL') return orders;
    return orders.filter((o) => o.orderStatus === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#DFD7C8]/60 border border-[#232220]/15 p-8 text-center space-y-4">
          <ShieldAlert className="w-8 h-8 text-[#4F5D42] mx-auto" />
          <h1 className="font-serif text-3xl text-[#232220]">Administrator Access Required</h1>
          <p className="text-xs text-[#5F5B55] leading-relaxed">
            Signed in as <strong>{user?.email}</strong> ({user?.role}). Register or sign in with an{' '}
            <strong>ADMIN</strong> account to manage catalog, coupons, orders, and users.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to="/"
              className="px-5 py-2.5 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.14em] uppercase"
            >
              Return Home
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 border border-[#232220] text-xs tracking-[0.14em] uppercase"
            >
              Register Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ---- Product Handlers ---- */
  const openCreateProduct = () => {
    setEditingProductId(null);
    setProductForm({
      productName: '',
      description: '',
      basePrice: 2500,
      discountPercentage: 0,
      quantity: 10,
      imageUrl: '/images/product-carafe.jpg',
      categoryId: categories[0]?.categoryId ?? 1,
      brandId: brands[0]?.brandId ?? 1,
      productStatus: 'IN_STOCK',
    });
    setProductFormOpen(true);
  };

  const openEditProduct = (p: Product) => {
    const matchedCat =
      p.categoryId ??
      categories.find((c) => c.categoryName.toLowerCase() === p.categoryName.toLowerCase())
        ?.categoryId ??
      categories[0]?.categoryId ??
      1;
    const matchedBrand =
      p.brandId ??
      brands.find((b) => b.brandName.toLowerCase() === p.brandName.toLowerCase())?.brandId ??
      brands[0]?.brandId ??
      1;

    setEditingProductId(p.productId);
    setProductForm({
      productName: p.productName,
      description: p.description,
      basePrice: p.basePrice,
      discountPercentage: p.discountPercentage,
      quantity: p.quantity,
      imageUrl: p.imageUrl,
      categoryId: matchedCat,
      brandId: matchedBrand,
      productStatus: p.productStatus,
    });
    setProductFormOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (editingProductId !== null) {
        await updateProduct(editingProductId, productForm);
        showToast('Product updated.', 'success');
      } else {
        await createProduct(productForm);
        showToast('Product created.', 'success');
      }
      setProductFormOpen(false);
      await loadAllAdminData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save product.'), 'error');
    }
  };

  const handleUpdateStock = async (productId: number) => {
    const qty = stockDrafts[productId] ?? 0;
    try {
      await updateProductStock(productId, qty);
      await loadAllAdminData();
      showToast(`Stock updated to ${qty}.`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update stock.'), 'error');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await deleteProduct(id);
      await loadAllAdminData();
      showToast('Product deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete product.'), 'error');
    }
  };

  const openAssetManager = async (productId: number) => {
    try {
      const fresh = await fetchProductById(productId);
      setAssetModalProduct(fresh);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not fetch product assets.'), 'error');
    }
  };

  const handleAddImage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!assetModalProduct || !newImageUrl.trim()) return;
    try {
      await addProductImage(assetModalProduct.productId, {
        imageUrl: newImageUrl.trim(),
        isPrimary: newImagePrimary,
      });
      setNewImageUrl('');
      setNewImagePrimary(false);
      await openAssetManager(assetModalProduct.productId);
      await loadAllAdminData();
      showToast('Product image added.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not add image.'), 'error');
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    if (!assetModalProduct) return;
    try {
      await deleteProductImage(imageId);
      await openAssetManager(assetModalProduct.productId);
      showToast('Image removed.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not remove image.'), 'error');
    }
  };

  const handleAddSpec = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!assetModalProduct || !newSpecKey.trim() || !newSpecValue.trim()) return;
    try {
      await addProductSpecification(assetModalProduct.productId, {
        specKey: newSpecKey.trim(),
        specValue: newSpecValue.trim(),
      });
      setNewSpecKey('');
      setNewSpecValue('');
      await openAssetManager(assetModalProduct.productId);
      showToast('Specification added.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not add specification.'), 'error');
    }
  };

  const handleDeleteSpec = async (specId: number) => {
    if (!assetModalProduct) return;
    try {
      await deleteProductSpecification(specId);
      await openAssetManager(assetModalProduct.productId);
      showToast('Specification removed.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not remove specification.'), 'error');
    }
  };

  /* ---- Category Handlers ---- */
  const handleSaveCategory = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (editingCategoryId !== null) {
        await updateCategory(editingCategoryId, categoryForm);
        showToast('Category updated.', 'success');
      } else {
        await createCategory(categoryForm);
        showToast('Category created.', 'success');
      }
      setEditingCategoryId(null);
      setCategoryForm({
        categoryName: '',
        description: '',
        imageUrl: '/images/product-carafe.jpg',
      });
      await Promise.all([loadAllAdminData(), refreshCatalogMeta()]);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save category.'), 'error');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await deleteCategory(id);
      await Promise.all([loadAllAdminData(), refreshCatalogMeta()]);
      showToast('Category deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete category.'), 'error');
    }
  };

  /* ---- Brand Handlers ---- */
  const handleSaveBrand = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (editingBrandId !== null) {
        await updateBrand(editingBrandId, brandForm);
        showToast('Brand updated.', 'success');
      } else {
        await createBrand(brandForm);
        showToast('Brand created.', 'success');
      }
      setEditingBrandId(null);
      setBrandForm({ brandName: '', logoUrl: '/images/hero-inset.jpg' });
      await Promise.all([loadAllAdminData(), refreshCatalogMeta()]);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save brand.'), 'error');
    }
  };

  const handleDeleteBrand = async (id: number) => {
    try {
      await deleteBrand(id);
      await Promise.all([loadAllAdminData(), refreshCatalogMeta()]);
      showToast('Brand deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete brand.'), 'error');
    }
  };

  /* ---- Coupon Handlers ---- */
  const handleCreateCoupon = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await createCoupon({
        ...couponForm,
        code: couponForm.code.trim().toUpperCase(),
      });
      setCouponForm({
        code: '',
        discountPercentage: 10,
        maxDiscountAmount: 1000,
        minOrderAmount: 1500,
        expiryDate: '2027-12-31',
        active: true,
      });
      await loadAllAdminData();
      showToast('Coupon created.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not create coupon.'), 'error');
    }
  };

  const handleDeleteCoupon = async (id: number) => {
    try {
      await deleteCoupon(id);
      await loadAllAdminData();
      showToast('Coupon deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete coupon.'), 'error');
    }
  };

  /* ---- Order Handlers ---- */
  const handleInspectOrder = async (orderId: number) => {
    try {
      const detail = await fetchOrderById(orderId);
      setSelectedOrderDetail(detail);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not load order details.'), 'error');
    }
  };

  const handleCancelOrderAdmin = async (orderId: number) => {
    try {
      await cancelOrder(orderId);
      await loadAllAdminData();
      if (selectedOrderDetail?.orderId === orderId) {
        const refreshed = await fetchOrderById(orderId);
        setSelectedOrderDetail(refreshed);
      }
      showToast('Order cancelled.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to cancel order.'), 'error');
    }
  };

  /* ---- User Handlers ---- */
  const handleSaveUser = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (editingUserId === null) return;
    try {
      await updateUser(editingUserId, userForm);
      setEditingUserId(null);
      await loadAllAdminData();
      showToast('User updated.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update user.'), 'error');
    }
  };

  const handleDeleteUser = async (id: number) => {
    try {
      await deleteUser(id);
      await loadAllAdminData();
      showToast('User deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete user.'), 'error');
    }
  };

  return (
    <AdminLayout activeTab={activeTab} onSelectTab={setActiveTab}>
      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Products', value: String(kpis.totalProducts) },
              { label: 'Low Stock Alerts', value: String(kpis.lowStockCount), accent: kpis.lowStockCount > 0 },
              { label: 'Total Orders', value: String(kpis.totalOrders) },
              { label: 'Total Revenue', value: formatINR(kpis.totalRevenue) },
              { label: 'Registered Users', value: String(kpis.totalUsers) },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="p-5 bg-[#DFD7C8]/55 border border-[#232220]/12 space-y-2"
              >
                <p className="text-[10px] tracking-[0.16em] uppercase text-[#5F5B55]">
                  {kpi.label}
                </p>
                <p
                  className={`font-serif text-3xl ${
                    kpi.accent ? 'text-amber-800' : 'text-[#232220]'
                  }`}
                >
                  {isLoading ? '—' : kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-[#F7F4EE] border border-[#232220]/12 p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#4F5D42]">
              <AlertTriangle className="w-4 h-4" />
              <span>Low Stock Watchlist (≤ 5 Units)</span>
            </div>

            {kpis.lowStockList.length === 0 ? (
              <p className="text-sm text-[#5F5B55]">All catalog items have healthy stock levels.</p>
            ) : (
              <div className="divide-y divide-[#232220]/10">
                {kpis.lowStockList.map((item) => (
                  <div
                    key={item.productId}
                    className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#232220]">{item.productName}</p>
                      <p className="text-xs text-[#5F5B55]">
                        {item.brandName} &bull; {item.categoryName}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-0.5 bg-[#DFD7C8] text-xs">
                        {item.quantity} remaining
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('products')}
                        className="text-xs text-[#4F5D42] underline cursor-pointer"
                      >
                        Restock
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#232220]">
              Catalog Inventory ({products.length})
            </h2>
            <button
              type="button"
              onClick={openCreateProduct}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.14em] uppercase hover:bg-[#4F5D42] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-[#232220]/12 bg-[#F7F4EE]">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[#DFD7C8]/60 border-b border-[#232220]/12 text-[11px] tracking-[0.14em] uppercase text-[#5F5B55]">
                  <th className="p-3.5">Product</th>
                  <th className="p-3.5">Category / Brand</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Stock Update</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232220]/10 text-sm">
                {products.map((p) => (
                  <tr key={p.productId}>
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={p.imageUrl}
                          alt={p.productName}
                          categoryName={p.categoryName}
                          className="w-11 h-14 object-cover bg-[#DFD7C8] shrink-0"
                        />
                        <div>
                          <p className="font-serif text-lg text-[#232220]">{p.productName}</p>
                          <p className="text-[11px] text-[#5F5B55]">ID #{p.productId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 text-xs text-[#5F5B55]">
                      <p className="text-[#232220]">{p.categoryName}</p>
                      <p>{p.brandName}</p>
                    </td>
                    <td className="p-3.5">
                      <p className="font-medium">{formatINR(p.finalPrice)}</p>
                      {p.discountPercentage > 0 && (
                        <p className="text-[11px] text-[#4F5D42]">{p.discountPercentage}% OFF</p>
                      )}
                    </td>
                    <td className="p-3.5">
                      <div className="inline-flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          value={stockDrafts[p.productId] ?? p.quantity}
                          onChange={(e) =>
                            setStockDrafts((prev) => ({
                              ...prev,
                              [p.productId]: Number(e.target.value),
                            }))
                          }
                          className="w-20 px-2 py-1 border border-[#232220]/20 text-xs bg-[#F7F4EE]"
                        />
                        <button
                          type="button"
                          onClick={() => void handleUpdateStock(p.productId)}
                          className="px-2.5 py-1 bg-[#DFD7C8] hover:bg-[#4F5D42] hover:text-[#F7F4EE] text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void openAssetManager(p.productId)}
                          title="Manage Images & Specifications"
                          className="p-1.5 border border-[#232220]/15 hover:border-[#4F5D42] text-[#232220] cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          title="Edit product"
                          className="p-1.5 border border-[#232220]/15 hover:border-[#4F5D42] text-[#232220] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(p.productId)}
                          title="Delete product"
                          className="p-1.5 border border-[#232220]/15 hover:border-red-700 text-[#5F5B55] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-4 p-6 bg-[#DFD7C8]/55 border border-[#232220]/15 space-y-4 h-fit"
          >
            <h2 className="font-serif text-2xl text-[#232220]">
              {editingCategoryId !== null ? 'Edit Category' : 'Add Category'}
            </h2>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={categoryForm.categoryName}
              onChange={(e) => setCategoryForm({ ...categoryForm, categoryName: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none"
            />
            <textarea
              rows={3}
              required
              placeholder="Description"
              value={categoryForm.description}
              onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none"
            />
            <input
              type="text"
              required
              placeholder="Image URL"
              value={categoryForm.imageUrl}
              onChange={(e) => setCategoryForm({ ...categoryForm, imageUrl: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.14em] uppercase hover:bg-[#4F5D42] cursor-pointer"
              >
                {editingCategoryId !== null ? 'Update' : 'Create'}
              </button>
              {editingCategoryId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategoryId(null);
                    setCategoryForm({ categoryName: '', description: '', imageUrl: '' });
                  }}
                  className="px-4 py-2.5 border border-[#232220]/25 text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.categoryId}
                className="p-4 bg-[#F7F4EE] border border-[#232220]/12 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <SafeImage
                    src={cat.imageUrl}
                    alt={cat.categoryName}
                    categoryName={cat.categoryName}
                    className="w-14 h-16 object-cover bg-[#DFD7C8]"
                  />
                  <div>
                    <h3 className="font-serif text-xl text-[#232220]">{cat.categoryName}</h3>
                    <p className="text-xs text-[#5F5B55]">{cat.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(cat.categoryId);
                      setCategoryForm({
                        categoryName: cat.categoryName,
                        description: cat.description,
                        imageUrl: cat.imageUrl,
                      });
                    }}
                    className="p-2 border border-[#232220]/15 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCategory(cat.categoryId)}
                    className="p-2 border border-[#232220]/15 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BRANDS TAB */}
      {activeTab === 'brands' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveBrand}
            className="lg:col-span-4 p-6 bg-[#DFD7C8]/55 border border-[#232220]/15 space-y-4 h-fit"
          >
            <h2 className="font-serif text-2xl text-[#232220]">
              {editingBrandId !== null ? 'Edit Brand' : 'Add Brand'}
            </h2>
            <input
              type="text"
              required
              placeholder="Brand Name"
              value={brandForm.brandName}
              onChange={(e) => setBrandForm({ ...brandForm, brandName: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none"
            />
            <input
              type="text"
              required
              placeholder="Logo URL"
              value={brandForm.logoUrl}
              onChange={(e) => setBrandForm({ ...brandForm, logoUrl: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.14em] uppercase hover:bg-[#4F5D42] cursor-pointer"
              >
                {editingBrandId !== null ? 'Update' : 'Create'}
              </button>
              {editingBrandId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingBrandId(null);
                    setBrandForm({ brandName: '', logoUrl: '' });
                  }}
                  className="px-4 py-2.5 border border-[#232220]/25 text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {brands.map((b) => (
              <div
                key={b.brandId}
                className="p-4 bg-[#F7F4EE] border border-[#232220]/12 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <BrandLogo
                    brandName={b.brandName}
                    logoUrl={b.logoUrl}
                    className="w-12 h-12"
                    textClassName="text-lg"
                  />
                  <div>
                    <h3 className="font-serif text-xl text-[#232220]">{b.brandName}</h3>
                    <p className="text-xs text-[#5F5B55]">Brand ID #{b.brandId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBrandId(b.brandId);
                      setBrandForm({ brandName: b.brandName, logoUrl: b.logoUrl });
                    }}
                    className="p-2 border border-[#232220]/15 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteBrand(b.brandId)}
                    className="p-2 border border-[#232220]/15 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COUPONS TAB */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-4 p-6 bg-[#DFD7C8]/55 border border-[#232220]/15 space-y-4 h-fit"
          >
            <h2 className="font-serif text-2xl text-[#232220]">Create Coupon</h2>
            <input
              type="text"
              required
              placeholder="Coupon Code (e.g. QUIET15)"
              value={couponForm.code}
              onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 text-sm uppercase outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase text-[#5F5B55] mb-1">
                  Discount %
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  required
                  value={couponForm.discountPercentage}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, discountPercentage: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#232220]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#5F5B55] mb-1">
                  Max Discount ₹
                </label>
                <input
                  type="number"
                  min={0}
                  value={couponForm.maxDiscountAmount}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, maxDiscountAmount: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#232220]/20 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase text-[#5F5B55] mb-1">
                  Min Order ₹
                </label>
                <input
                  type="number"
                  min={0}
                  value={couponForm.minOrderAmount}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, minOrderAmount: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#232220]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#5F5B55] mb-1">
                  Expiry Date
                </label>
                <input
                  type="date"
                  value={couponForm.expiryDate}
                  onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#232220]/20 text-sm"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={couponForm.active}
                onChange={(e) => setCouponForm({ ...couponForm, active: e.target.checked })}
                className="accent-[#4F5D42]"
              />
              <span>Active</span>
            </label>
            <button
              type="submit"
              className="w-full py-2.5 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.14em] uppercase hover:bg-[#4F5D42] cursor-pointer"
            >
              Create Coupon
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {coupons.length === 0 ? (
              <p className="text-sm text-[#5F5B55]">No coupons found in backend.</p>
            ) : (
              coupons.map((c) => (
                <div
                  key={c.couponId}
                  className="p-4 bg-[#F7F4EE] border border-[#232220]/12 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-base font-semibold text-[#232220]">
                        {c.code}
                      </span>
                      <span className="px-2 py-0.5 bg-[#4F5D42] text-[#F7F4EE] text-[10px] uppercase">
                        {c.discountPercentage}% OFF
                      </span>
                    </div>
                    <p className="text-xs text-[#5F5B55] mt-1">
                      Min Order: {formatINR(c.minOrderAmount ?? 0)} &bull; Max Cap:{' '}
                      {formatINR(c.maxDiscountAmount ?? 0)} &bull; Expires: {c.expiryDate || '—'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCoupon(c.couponId)}
                    className="p-2 border border-[#232220]/15 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl text-[#232220]">
              All Orders ({filteredOrders.length})
            </h2>
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="px-3 py-2 bg-[#F7F4EE] border border-[#232220]/20 text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="PLACED">PLACED</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div className="overflow-x-auto border border-[#232220]/12 bg-[#F7F4EE]">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-[#DFD7C8]/60 border-b border-[#232220]/12 text-[11px] tracking-[0.14em] uppercase text-[#5F5B55]">
                  <th className="p-3.5">Order #</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Final Amount</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232220]/10 text-sm">
                {filteredOrders.map((o) => (
                  <tr key={o.orderId}>
                    <td className="p-3.5 font-medium text-[#232220]">#{o.orderNumber}</td>
                    <td className="p-3.5 text-xs text-[#5F5B55]">
                      {formatDateShort(o.createdAt ?? o.orderDate)}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 bg-[#DFD7C8] text-[10px] tracking-[0.12em] uppercase">
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="p-3.5 font-medium">{formatINR(o.finalAmount)}</td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => void handleInspectOrder(o.orderId)}
                        className="px-3 py-1 border border-[#232220]/20 text-[11px] uppercase cursor-pointer"
                      >
                        Inspect
                      </button>
                      {o.orderStatus === 'PLACED' && (
                        <button
                          type="button"
                          onClick={() => void handleCancelOrderAdmin(o.orderId)}
                          className="px-3 py-1 border border-red-700/40 text-red-700 text-[11px] uppercase cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedOrderDetail && (
            <div className="p-6 bg-[#DFD7C8]/55 border border-[#232220]/15 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl">
                  Order #{selectedOrderDetail.orderNumber} Details
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedOrderDetail(null)}
                  className="p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#5F5B55]">
                Address: {selectedOrderDetail.shippingAddress || '—'}
              </p>
              <div className="space-y-1 text-xs">
                {selectedOrderDetail.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {it.productName} &times; {it.quantity}
                    </span>
                    <span>{formatINR(it.totalPrice)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <h2 className="font-serif text-2xl text-[#232220]">
            Registered Users ({users.length})
          </h2>

          {editingUserId !== null && (
            <form
              onSubmit={handleSaveUser}
              className="p-5 bg-[#DFD7C8]/60 border border-[#232220]/15 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <input
                type="text"
                required
                value={userForm.fullName}
                onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                placeholder="Full Name"
                className="px-3 py-2 bg-[#F7F4EE] border border-[#232220]/20 text-xs"
              />
              <input
                type="tel"
                required
                value={userForm.phoneNumber}
                onChange={(e) => setUserForm({ ...userForm, phoneNumber: e.target.value })}
                placeholder="Phone"
                className="px-3 py-2 bg-[#F7F4EE] border border-[#232220]/20 text-xs"
              />
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value as UserRole })}
                className="px-3 py-2 bg-[#F7F4EE] border border-[#232220]/20 text-xs"
              >
                <option value="CUSTOMER">CUSTOMER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#4F5D42] text-[#F7F4EE] text-xs uppercase cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingUserId(null)}
                  className="px-4 py-2 border border-[#232220]/25 text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto border border-[#232220]/12 bg-[#F7F4EE]">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[#DFD7C8]/60 border-b border-[#232220]/12 text-[11px] tracking-[0.14em] uppercase text-[#5F5B55]">
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Phone</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232220]/10 text-sm">
                {users.map((u) => (
                  <tr key={u.userId}>
                    <td className="p-3.5 font-medium text-[#232220]">{u.fullName}</td>
                    <td className="p-3.5 text-xs text-[#5F5B55]">{u.email}</td>
                    <td className="p-3.5 text-xs text-[#5F5B55]">{u.phoneNumber}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 bg-[#DFD7C8] text-[10px] uppercase tracking-wider">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUserId(u.userId);
                          setUserForm({
                            fullName: u.fullName,
                            email: u.email,
                            phoneNumber: u.phoneNumber,
                            role: u.role,
                          });
                        }}
                        className="p-1.5 border border-[#232220]/15 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteUser(u.userId)}
                        className="p-1.5 border border-[#232220]/15 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {productFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#232220]/40"
            onClick={() => setProductFormOpen(false)}
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative w-full max-w-xl bg-[#F7F4EE] border border-[#232220]/15 p-6 sm:p-8 space-y-4 z-10 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#232220]/10">
              <h2 className="font-serif text-2xl">
                {editingProductId !== null ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductFormOpen(false)}
                className="cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Product Name"
              value={productForm.productName}
              onChange={(e) => setProductForm({ ...productForm, productName: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none"
            />

            <textarea
              rows={3}
              required
              placeholder="Description"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none"
            />

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] uppercase text-[#5F5B55] mb-1">
                  Base Price ₹
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={productForm.basePrice}
                  onChange={(e) =>
                    setProductForm({ ...productForm, basePrice: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-[#232220]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#5F5B55] mb-1">
                  Discount %
                </label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={productForm.discountPercentage}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      discountPercentage: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 border border-[#232220]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#5F5B55] mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={productForm.quantity}
                  onChange={(e) =>
                    setProductForm({ ...productForm, quantity: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-[#232220]/20 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase text-[#5F5B55] mb-1">
                  Category
                </label>
                <select
                  value={productForm.categoryId}
                  onChange={(e) =>
                    setProductForm({ ...productForm, categoryId: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-[#232220]/20 text-sm bg-[#F7F4EE]"
                >
                  {categories.map((c) => (
                    <option key={c.categoryId} value={c.categoryId}>
                      {c.categoryName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#5F5B55] mb-1">Brand</label>
                <select
                  value={productForm.brandId}
                  onChange={(e) =>
                    setProductForm({ ...productForm, brandId: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-[#232220]/20 text-sm bg-[#F7F4EE]"
                >
                  {brands.map((b) => (
                    <option key={b.brandId} value={b.brandId}>
                      {b.brandName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <input
              type="text"
              required
              placeholder="Primary Image URL"
              value={productForm.imageUrl}
              onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none"
            />

            <button
              type="submit"
              className="w-full py-3 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] cursor-pointer"
            >
              {editingProductId !== null ? 'Update Product' : 'Create Product'}
            </button>
          </form>
        </div>
      )}

      {/* PRODUCT IMAGES & SPECIFICATIONS MANAGER MODAL */}
      {assetModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#232220]/40"
            onClick={() => setAssetModalProduct(null)}
          />
          <div className="relative w-full max-w-2xl bg-[#F7F4EE] border border-[#232220]/15 p-6 sm:p-8 space-y-6 z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#232220]/10">
              <div>
                <p className="text-[10px] tracking-[0.16em] uppercase text-[#4F5D42]">
                  Product Assets
                </p>
                <h2 className="font-serif text-2xl text-[#232220]">
                  {assetModalProduct.productName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAssetModalProduct(null)}
                className="cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Gallery Images */}
            <div className="space-y-3">
              <h3 className="text-xs tracking-[0.14em] uppercase text-[#232220] flex items-center gap-2">
                <ImagePlus className="w-4 h-4 text-[#4F5D42]" />
                <span>Gallery Images</span>
              </h3>
              <form onSubmit={handleAddImage} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  required
                  placeholder="Image URL..."
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="flex-1 min-w-[200px] px-3 py-2 border border-[#232220]/20 text-xs bg-[#DFD7C8]/30"
                />
                <label className="inline-flex items-center gap-1.5 text-xs px-2">
                  <input
                    type="checkbox"
                    checked={newImagePrimary}
                    onChange={(e) => setNewImagePrimary(e.target.checked)}
                    className="accent-[#4F5D42]"
                  />
                  <span>Primary</span>
                </label>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#232220] text-[#F7F4EE] text-xs uppercase cursor-pointer"
                >
                  Add Image
                </button>
              </form>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {assetModalProduct.images?.map((img) => (
                  <div
                    key={img.imageId}
                    className="relative border border-[#232220]/15 bg-[#DFD7C8] aspect-square overflow-hidden"
                  >
                    <SafeImage
                      src={img.imageUrl}
                      alt={assetModalProduct.productName}
                      categoryName={assetModalProduct.categoryName}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => void handleDeleteImage(img.imageId)}
                      className="absolute top-1 right-1 p-1 bg-[#F7F4EE] text-red-700 cursor-pointer"
                      title="Delete image"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Specifications */}
            <div className="space-y-3 pt-4 border-t border-[#232220]/12">
              <h3 className="text-xs tracking-[0.14em] uppercase text-[#232220] flex items-center gap-2">
                <ListPlus className="w-4 h-4 text-[#4F5D42]" />
                <span>Specifications</span>
              </h3>
              <form onSubmit={handleAddSpec} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Key (e.g. Material)"
                  value={newSpecKey}
                  onChange={(e) => setNewSpecKey(e.target.value)}
                  className="px-3 py-2 border border-[#232220]/20 text-xs bg-[#DFD7C8]/30"
                />
                <input
                  type="text"
                  required
                  placeholder="Value (e.g. Stoneware)"
                  value={newSpecValue}
                  onChange={(e) => setNewSpecValue(e.target.value)}
                  className="px-3 py-2 border border-[#232220]/20 text-xs bg-[#DFD7C8]/30"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#4F5D42] text-[#F7F4EE] text-xs uppercase cursor-pointer"
                >
                  Add Spec
                </button>
              </form>

              <div className="divide-y divide-[#232220]/10 border border-[#232220]/12">
                {assetModalProduct.specifications?.map((spec) => (
                  <div
                    key={spec.specId}
                    className="px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <span>
                      <strong>{spec.specKey}:</strong> {spec.specValue}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSpec(spec.specId)}
                      className="text-[#5F5B55] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
