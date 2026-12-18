
-- products on sale, price > 20, most expensive first
SELECT ProductName, UnitPrice
FROM Products
WHERE Discontinued = 0
  AND UnitPrice > 20
ORDER BY UnitPrice DESC;


-- all Seafood products with category name
SELECT Products.ProductName, Categories.CategoryName
FROM Products
JOIN Categories ON Categories.CategoryID = Products.CategoryID
WHERE Categories.CategoryName = 'Seafood';

-- products that need reorder: on sale and stock <= reorder level
SELECT Products.ProductName,
       Categories.CategoryName,
       Suppliers.CompanyName,
       Suppliers.Country
FROM Products
JOIN Categories ON Categories.CategoryID = Products.CategoryID
JOIN Suppliers ON Suppliers.SupplierID = Products.SupplierID
WHERE Products.Discontinued = 0
  AND Products.UnitsInStock <= Products.ReorderLevel;
