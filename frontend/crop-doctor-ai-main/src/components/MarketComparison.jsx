import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MarketComparison = ({ state, district, commodity }) => {
  const [markets, setMarkets] = useState(null);
  const [loading, setLoading] = useState(false);

  const titleText = ('📊 Market Comparison');
  const bestPriceText = ('Best Price');
  const avgPriceText = ('Average Price');
  const totalMarketsText = ('Markets');
  const worstPriceText = ('Lowest Price');
  const priceDiffText = ('Price difference');
  const priceDiffSuffix = ('difference between best and worst market');
  const loadingText = ('Loading markets...');
  const colIndex = ('No.');
  const colMarket = ('Market');
  const colDistrict = ('District');
  const colPrice = ('Price (₹)');
  const colDate = ('Date');
  const colNav = ('Navigation');
  const navigateText = ('🗺️ Navigate');

  useEffect(() => {
    if (state && district && commodity) {
      fetchMarkets();
    }
  }, [state, district, commodity]);

  const fetchMarkets = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:5002/market-comparison', {
        params: { state, district, commodity }
      });
      setMarkets(response.data);
    } catch (error) {
      console.error('Error fetching markets:', error);
    }
    setLoading(false);
  };

  if (loading) return <div className="text-center p-4">{loadingText}</div>;
  if (!markets) return null;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
      <h2 className="text-2xl font-bold mb-4 flex items-center">
        {titleText}
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4">
          <div className="text-green-600 text-sm font-semibold">{bestPriceText}</div>
          <div className="text-2xl font-bold text-green-700">₹{markets.best_market.price}</div>
          <div className="text-sm text-gray-600">{markets.best_market.market}</div>
          <div className="text-xs text-gray-500">{markets.best_market.district}</div>
        </div>

        <div className="bg-orange-50 border-2 border-orange-400 rounded-lg p-4">
          <div className="text-orange-600 text-sm font-semibold">{avgPriceText}</div>
          <div className="text-2xl font-bold text-orange-700">₹{markets.average_price}</div>
          <div className="text-sm text-gray-600">{markets.total_markets} {totalMarketsText}</div>
        </div>

        <div className="bg-red-50 border-2 border-red-400 rounded-lg p-4">
          <div className="text-red-600 text-sm font-semibold">{worstPriceText}</div>
          <div className="text-2xl font-bold text-red-700">₹{markets.worst_market.price}</div>
          <div className="text-sm text-gray-600">{markets.worst_market.market}</div>
          <div className="text-xs text-gray-500">{markets.worst_market.district}</div>
        </div>
      </div>

      {/* Price Difference Alert */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
        <p className="text-blue-800">
          💡 <strong>{priceDiffText}:</strong> ₹{markets.price_difference} {priceDiffSuffix}
        </p>
      </div>

      {/* All Markets Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-100 border-b">
              <th className="text-left p-3">{colIndex}</th>
              <th className="text-left p-3">{colMarket}</th>
              <th className="text-left p-3">{colDistrict}</th>
              <th className="text-left p-3">{colPrice}</th>
              <th className="text-left p-3">{colDate}</th>
              <th className="text-left p-3">{colNav}</th>
            </tr>
          </thead>
          <tbody>
            {markets.all_markets.map((market, index) => (
              <tr key={index} className="border-b hover:bg-gray-50">
                <td className="p-3">{index + 1}</td>
                <td className="p-3 font-semibold">{market.market}</td>
                <td className="p-3">{market.district}</td>
                <td className="p-3">
                  <span className={`font-bold ${
                    market.price === markets.best_market.price 
                      ? 'text-green-600' 
                      : market.price === markets.worst_market.price 
                      ? 'text-red-600' 
                      : 'text-gray-700'
                  }`}>
                    ₹{market.price}
                  </span>
                </td>
                <td className="p-3 text-sm text-gray-600">{market.date}</td>
                <td className="p-3">
                  <a 
                    href={`https://www.google.com/maps/search/${encodeURIComponent(market.market + ' ' + market.district + ' ' + state)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:text-blue-700"
                  >
                    {navigateText}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>


  );
};

export default MarketComparison;