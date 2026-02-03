import { useState } from 'react';
import { ethers } from 'ethers';
import ContractData from './contract_data.json';
import './App.css';

function App() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("");
  
  // 1. NEW: State to store the "Research Data"
  const [txDetails, setTxDetails] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: ""
  });

  async function connectWallet() {
    if (!window.ethereum) return alert("Install MetaMask!");
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    setWalletAddress(accounts[0]);
  }

  function handleInput(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function registerUser() {
    if (!walletAddress) return;
    if (!formData.name || !formData.email) return alert("Please fill in all fields!");

    try {
      setIsLoading(true);
      setStatus("Step 1: Asking Wallet to Sign...");
      setTxDetails(null); // Clear previous data

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const contract = new ethers.Contract(ContractData.address, ContractData.abi, signer);

      const tx = await contract.registerIdentity(formData.name, formData.email, "student");
      
      setStatus("Step 2: Mining Block... (Please Wait)");
      
      // 2. NEW: Capture the Receipt
      const receipt = await tx.wait();

      setStatus("✅ Identity Registered Successfully!");
      
      // 3. NEW: Save the Metrics for display
      setTxDetails({
        hash: receipt.transactionHash,
        block: receipt.blockNumber,
        gas: receipt.gasUsed.toString() // Convert BigNumber to readable text
      });

    } catch (error) {
      console.error(error);
      if (error.message && error.message.includes("Already registered")) {
        setStatus("This wallet is already registered!");
      } else {
        setStatus("Error: " + (error.reason || error.message));
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="dashboard">
      <div className="card">
        <h1>Thesis Identity System</h1>
        <p>Blockchain-Based Educational Verification</p>
        
        {!walletAddress ? (
          <button className="btn-connect" onClick={connectWallet}>Connect Wallet</button>
        ) : (
          <div>
            <div className="status-badge">● Connected: {walletAddress.substring(0, 6)}...</div>
            
            <div style={{ textAlign: 'left', margin: '20px 0' }}>
              <label>Full Name:</label>
              <input type="text" name="name" placeholder="Ex: Istiaque Ahmed" className="input-field" onChange={handleInput} />
              
              <label>Email Address:</label>
              <input type="email" name="email" placeholder="Ex: istiaque73@gmail.com" className="input-field" onChange={handleInput} />
            </div>

            <button 
              className="btn-connect" 
              onClick={registerUser}
              disabled={isLoading}
              style={{ width: '100%', backgroundColor: '#22c55e' }}
            >
              {isLoading ? "Processing..." : "Register Identity"}
            </button>

            {/* Status Message */}
            {status && <p style={{ marginTop: '15px', color: '#fbbf24' }}>{status}</p>}

            {/* 4. NEW: Research Data Visualization */}
            {txDetails && (
              <div className="receipt-box">
                <h3>Blockchain Metrics</h3>
                <div className="metric-row">
                  <span>Block Number:</span>
                  <strong>#{txDetails.block}</strong>
                </div>
                <div className="metric-row">
                  <span>Gas Used:</span>
                  <strong>{txDetails.gas} units</strong>
                </div>
                <div className="metric-row">
                  <span>Tx Hash:</span>
                  <a href="#" style={{color: '#3b82f6'}} title={txDetails.hash}>
                    {txDetails.hash.substring(0, 15)}...
                  </a>
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}

export default App;