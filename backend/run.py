import uvicorn
import os

if __name__ == "__main__":
    # Get port from environment or default to 3000
    port = int(os.environ.get("PORT", 3000))
    # Run the uvicorn server
    print(f"Starting SafeHer Backend Server on http://127.0.0.1:{port}")
    uvicorn.run("main:app", host="127.0.0.1", port=port, reload=True)
 
