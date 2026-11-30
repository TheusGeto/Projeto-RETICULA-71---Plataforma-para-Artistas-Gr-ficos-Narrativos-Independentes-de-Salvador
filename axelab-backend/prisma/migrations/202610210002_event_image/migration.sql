-- Existing UI uploads images as data URLs; TEXT cannot hold a normal image.
ALTER TABLE `events` MODIFY `image` LONGTEXT NULL;
