-- Limitar el tamaño de las imágenes del catálogo a 2 MB.
update storage.buckets
set file_size_limit = 2097152
where id = 'product-images';
