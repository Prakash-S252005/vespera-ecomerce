import { useCallback, useEffect, useState } from 'react';
import { fetchBrands, fetchCategories, fetchProducts, getApiErrorMessage } from '../services/api';
import { mockBrands, mockCategories, mockProducts } from '../services/mockData';
import type { Brand, Category, Product } from '../types';

interface UseCatalogResult {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  isLoading: boolean;
  usingFallback: boolean;
  error: string | null;
  reloadCatalog: () => Promise<void>;
}

export function useCatalog(): UseCatalogResult {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [brands, setBrands] = useState<Brand[]>(mockBrands);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const reloadCatalog = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [productsRes, categoriesRes, brandsRes] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchBrands(),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
      setBrands(brandsRes.data);
      setUsingFallback(
        productsRes.isFallback || categoriesRes.isFallback || brandsRes.isFallback
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load catalog.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchProducts(), fetchCategories(), fetchBrands()])
      .then(([productsRes, categoriesRes, brandsRes]) => {
        if (!active) return;
        setProducts(productsRes.data);
        setCategories(categoriesRes.data);
        setBrands(brandsRes.data);
        setUsingFallback(
          productsRes.isFallback || categoriesRes.isFallback || brandsRes.isFallback
        );
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load catalog.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { products, categories, brands, isLoading, usingFallback, error, reloadCatalog };
}
