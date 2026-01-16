import { useState } from 'react'
import axios from 'axios'

function App() {
  // --- STATE ---
  const [selectedFile, setSelectedFile] = useState(null)
  const [colorMode, setColorMode] = useState("BW")
  const [sideMode, setSideMode] = useState("SINGLE")
  
  const [currentResult, setCurrentResult] = useState(null) // The result of ONE file calculation
  const [cart, setCart] = useState([]) // The list of all files
  const [orderSuccess, setOrderSuccess] = useState(null) // Stores the pickup code
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // --- ACTIONS ---

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0])
    setCurrentResult(null)
    setError("")
  }

  // 1. Calculate Price (Same as before)
  const handleCalculate = async () => {
    if (!selectedFile) {
      setError("Please select a PDF file first!")
      return
    }

    setLoading(true)
    setError("")
    
    const formData = new FormData()
    formData.append("file", selectedFile)
    formData.append("color_mode", colorMode)
    formData.append("side_mode", sideMode)

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/v1/calculate-price", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      setCurrentResult(response.data)
    } catch (err) {
      console.error(err)
      setError("Calculation failed.")
    } finally {
      setLoading(false)
    }
  }

  // 2. Add to Cart (New!)
  const handleAddToCart = () => {
    if (currentResult) {
      // Add current result to the cart list
      setCart([...cart, { ...currentResult, color_mode: colorMode, side_mode: sideMode }])
      
      // Reset the inputs for the next file
      setSelectedFile(null)
      setCurrentResult(null)
      // Reset file input in UI
      document.getElementById("fileInput").value = ""
    }
  }

  // 3. Checkout (The Big One)
  const handleCheckout = async () => {
    setLoading(true)
    
    // Calculate total order amount
    const totalAmount = cart.reduce((sum, item) => sum + item.total_cost, 0)

    // Prepare Payload (Matches the Swagger JSON test we did)
    const payload = {
      shop_id: 1, 
      total_amount: totalAmount,
      items: cart.map(item => ({
        filename: item.filename,
        system_filename: item.system_filename, // FIX: Pass the saved name
        page_count: item.pages,
        color_mode: item.color_mode,
        side_mode: item.side_mode,
        price: item.total_cost
      }))
    }

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/v1/create-order", payload)
      setOrderSuccess(response.data) // Save the success message
      setCart([]) // Clear cart
    } catch (err) {
      console.error(err)
      setError("Checkout failed.")
    } finally {
      setLoading(false)
    }
  }

  // --- RENDER ---

  // If Order Placed, Show Success Screen
  if (orderSuccess) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Arial' }}>
        <h1 style={{ color: 'green' }}>✅ Order Placed!</h1>
        <h3>Your Pickup Code:</h3>
        <div style={{ fontSize: '40px', fontWeight: 'bold', border: '2px dashed #333', display: 'inline-block', padding: '20px' }}>
          {orderSuccess.short_code}
        </div>
        <p>Go to the shop and show this code.</p>
        <button onClick={() => setOrderSuccess(null)} style={{ marginTop: '20px', padding: '10px' }}>
          Place Another Order
        </button>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '800px', margin: '50px auto', fontFamily: 'Arial, sans-serif', padding: '20px' }}>
      <h1 style={{ textAlign: 'center' }}>🖨️ Anti-Print Student App</h1>
      
      {/* SECTION 1: Calculator */}
      <div style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '10px', marginBottom: '30px' }}>
        <h3>1. Upload & Calculate</h3>
        <input id="fileInput" type="file" accept=".pdf" onChange={handleFileChange} />
        
        <div style={{ marginTop: '10px', display: 'flex', gap: '20px' }}>
          <select value={colorMode} onChange={(e) => setColorMode(e.target.value)}>
            <option value="BW">Black & White</option>
            <option value="COLOR">Color</option>
          </select>
          <select value={sideMode} onChange={(e) => setSideMode(e.target.value)}>
            <option value="SINGLE">Single Side</option>
            <option value="DUPLEX">Back-to-Back</option>
          </select>
          <button onClick={handleCalculate} disabled={loading} style={{ backgroundColor: '#007bff', color: 'white', border: 'none', padding: '5px 15px', borderRadius: '5px' }}>
            {loading ? "..." : "Calculate"}
          </button>
        </div>

        {/* Show Estimation Result */}
        {currentResult && (
          <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#1e456b', borderRadius: '5px' }}>
            <p><strong>{currentResult.filename}</strong>: {currentResult.pages} Pages × ₹{currentResult.rate_applied} = <strong>₹{currentResult.total_cost}</strong></p>
            <button onClick={handleAddToCart} style={{ width: '100%', backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px', borderRadius: '5px', marginTop: '10px' }}>
              Add to Cart 🛒
            </button>
          </div>
        )}
        {error && <p style={{ color: 'red' }}>{error}</p>}
      </div>

      {/* SECTION 2: Cart Summary */}
      {cart.length > 0 && (
        <div style={{ border: '1px solid #333', padding: '20px', borderRadius: '10px' }}>
          <h3>🛒 Your Cart ({cart.length} items)</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {cart.map((item, index) => (
              <li key={index} style={{ borderBottom: '1px solid #eee', padding: '10px 0', display: 'flex', justifyContent: 'space-between' }}>
                <span>📄 {item.filename} ({item.color_mode}, {item.side_mode})</span>
                <strong>₹{item.total_cost}</strong>
              </li>
            ))}
          </ul>
          
          <div style={{ textAlign: 'right', marginTop: '20px' }}>
            <h2>Total: ₹{cart.reduce((sum, item) => sum + item.total_cost, 0)}</h2>
            <button onClick={handleCheckout} style={{ fontSize: '18px', padding: '10px 30px', backgroundColor: 'black', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
              Place Order 🚀
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App