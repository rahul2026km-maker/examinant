// What can be bought and for how much. No Express or Razorpay here, so it is easy to test.

export const ITEM_COLLECTIONS = {
  course: ['courses'],
  testSeries: ['testSeries'],
  // A resource is sold alone or as a package
  resource: ['resources', 'resource_packages'],
};

/** Same rule as the coupon box on the test series page. */
export const couponDiscount = (coupon, amount) => {
  if (String(coupon || '').trim().toUpperCase() !== 'EX14931JUL') return 0;
  return amount === 299 ? 150 : Math.round(amount * 0.5);
};

/** Title and price of an item from its database record, or an error when it is not for sale. */
export const priceItem = ({ itemType, collection, data, coupon }) => {
  const notForSale = { error: 'This item is not available for purchase.' };
  if (!data) return notForSale;

  let title;
  let amount;
  let category;
  if (itemType === 'course') {
    if (data.status !== 'published' || data.accessType !== 'paid') return notForSale;
    title = data.title;
    amount = Number(data.pricing?.amount);
    category = data.examCategory || 'General';
  } else if (itemType === 'testSeries') {
    if (['draft', 'archived'].includes(data.status) || data.batchOnlyId || data.pricing?.type !== 'paid') return notForSale;
    title = data.name;
    amount = Number(data.pricing?.amount);
    amount -= couponDiscount(coupon, amount);
    category = data.examCategory || 'General';
  } else {
    const isListed = collection === 'resource_packages'
      ? data.status === 'published'
      : (data.isApproved === true || data.status === 'approved') && !data.packageId;
    if (!isListed || data.isFree) return notForSale;
    title = data.title;
    amount = Number(data.price);
    category = 'Resource';
  }

  // Razorpay's minimum is ₹1
  if (!Number.isFinite(amount) || amount < 1) return notForSale;
  return { title: title || 'Untitled', amount, category };
};

/** The records a purchase creates, with every field name the website already reads. */
export const buildPurchase = ({ itemType, itemId, title, category, subCategory, price, paymentId, orderId }) => ({
  itemId,
  ...(itemType === 'resource' ? { resourceId: itemId } : { seriesId: itemId, testId: itemId, testTitle: title }),
  ...(itemType === 'course' ? { courseId: itemId } : {}),
  title,
  seriesTitle: title,
  type: { course: 'course', testSeries: 'series', resource: 'resource' }[itemType],
  category,
  subCategory: subCategory || '',
  price,
  status: 'active',
  paymentId,
  orderId,
  paymentStatus: 'completed',
});
