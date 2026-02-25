<?php
session_start();
require_once "../backend/config/database.php";

// Protect the page - Only logged in users can create alerts
if (!isset($_SESSION["user"])) {
    header("Location: login.php");
    exit();
}

$barangays = ["Ilocanos Norte", "Poro", "Pagadaraoan", "Lingsat"];
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Request Alert | Alertanet</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body class="bg-red-50 min-h-screen flex text-gray-800">

    <aside class="w-64 bg-red-800 text-white flex-shrink-0 hidden md:flex flex-col shadow-xl">
        <div class="p-6 border-b border-red-700">
            <h1 class="text-2xl font-black tracking-tighter uppercase italic">Alertanet</h1>
        </div>
        
        <nav class="flex-1 p-4 space-y-2">
            <a href="dashboard.php" class="flex items-center space-x-3 p-3 hover:bg-red-700 rounded-lg transition text-sm">
                <i class="fas fa-th-large w-5 text-red-400"></i>
                <span>Dashboard</span>
            </a>
            <a href="requests.php" class="flex items-center space-x-3 p-3 bg-red-900 rounded-lg transition text-sm font-bold shadow-inner">
                <i class="fas fa-file-medical w-5"></i>
                <span>Request Form</span>
            </a>
            
            <div class="pt-6 pb-2">
                <p class="text-[10px] uppercase text-red-300 font-bold px-3 tracking-widest">Barangay Monitoring</p>
            </div>
            <?php foreach ($barangays as $brgy): ?>
                <a href="#" class="flex items-center space-x-3 p-3 hover:bg-red-700 rounded-lg transition text-sm group">
                    <i class="fas fa-map-marker-alt text-red-400 text-xs group-hover:text-white transition"></i>
                    <span><?php echo $brgy; ?></span>
                </a>
            <?php endforeach; ?>
        </nav>

        <div class="p-4 border-t border-red-700">
            <a href="../backend/logout.php" class="flex items-center space-x-3 p-3 hover:bg-red-900 rounded-lg text-red-200 transition">
                <i class="fas fa-sign-out-alt"></i>
                <span>Logout</span>
            </a>
        </div>
    </aside>

    <main class="flex-1 flex flex-col min-w-0">
        <header class="bg-white border-b border-red-100 h-16 flex items-center justify-between px-8 shadow-sm">
            <div class="flex items-center text-red-600 font-bold">
                <i class="fas fa-plus-circle mr-2"></i>
                <span>Create New Alert Record</span>
            </div>

            <div class="flex items-center space-x-4">
                <span class="text-sm font-bold text-gray-800"><?php echo htmlspecialchars($_SESSION["user"]); ?></span>
                <div class="h-10 w-10 rounded-full bg-red-600 flex items-center justify-center text-white font-black italic shadow-md">
                    A
                </div>
            </div>
        </header>

        <section class="p-8 flex justify-center overflow-y-auto">
            <div class="w-full max-w-2xl">
                <div class="mb-8 text-center md:text-left">
                    <h2 class="text-3xl font-black text-gray-900 tracking-tight uppercase italic">Alert Request</h2>
                    <p class="text-gray-500">Fill out the details below to broadcast a notification to the dashboard.</p>
                </div>

                <div class="bg-white rounded-3xl shadow-2xl overflow-hidden border border-red-100">
                    <div class="bg-red-600 p-4 text-white text-center text-xs font-black tracking-widest uppercase">
                        Emergency Broadcast Input System
                    </div>

                    <form action="../backend/process_alert.php" method="POST" class="p-8 space-y-6">
                        <div>
                            <label class="block text-xs font-black text-red-800 uppercase mb-2 tracking-widest">Select Barangay</label>
                            <div class="relative">
                                <select name="barangay" required class="w-full px-4 py-4 bg-red-50 border-2 border-red-100 rounded-2xl focus:ring-4 focus:ring-red-200 focus:border-red-500 outline-none transition appearance-none font-bold text-gray-700">
                                    <option value="" disabled selected>Choose a location...</option>
                                    <?php foreach ($barangays as $brgy): ?>
                                        <option value="<?php echo $brgy; ?>"><?php echo $brgy; ?></option>
                                    <?php endforeach; ?>
                                </select>
                                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-red-600">
                                    <i class="fas fa-chevron-down"></i>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label class="block text-xs font-black text-red-800 uppercase mb-2 tracking-widest">Alert Subject</label>
                            <input 
                                type="text" 
                                name="title" 
                                required 
                                placeholder="e.g., SEVERE FLOOD WARNING" 
                                class="w-full px-4 py-4 bg-red-50 border-2 border-red-100 rounded-2xl focus:ring-4 focus:ring-red-200 focus:border-red-500 outline-none transition font-bold placeholder-red-200"
                            >
                        </div>

                        <div>
                            <label class="block text-xs font-black text-red-800 uppercase mb-2 tracking-widest">Instructions / Message</label>
                            <textarea 
                                name="message" 
                                rows="5" 
                                required 
                                placeholder="State the emergency details and necessary actions for residents..." 
                                class="w-full px-4 py-4 bg-red-50 border-2 border-red-100 rounded-2xl focus:ring-4 focus:ring-red-200 focus:border-red-500 outline-none transition font-medium placeholder-red-200"
                            ></textarea>
                        </div>

                        <div class="pt-4">
                            <button 
                                type="submit" 
                                class="w-full bg-red-600 hover:bg-red-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-red-200 transition-all active:scale-[0.98] uppercase tracking-widest flex items-center justify-center"
                            >
                                <i class="fas fa-paper-plane mr-2"></i>
                                Dispatch Alert
                            </button>
                        </div>
                    </form>
                </div>
                
                <p class="mt-6 text-center text-xs text-gray-400 font-medium italic">
                    Note: Dispatching an alert will make it visible to all authorized personnel on the Alertanet dashboard.
                </p>
            </div>
        </section>
    </main>

</body>
</html>