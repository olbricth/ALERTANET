<?php
session_start();
require_once "../backend/config/database.php";

// Protect the page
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
    <title>Dashboard | Alertanet</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body class="bg-red-50 min-h-screen flex text-gray-800">

    <aside class="w-64 bg-red-800 text-white flex-shrink-0 hidden md:flex flex-col shadow-xl">
        <div class="p-6 border-b border-red-700">
            <h1 class="text-2xl font-black tracking-tighter uppercase italic">Alertanet</h1>
        </div>
        
        <nav class="flex-1 p-4 space-y-2">
            <a href="dashboard.php" class="flex items-center space-x-3 p-3 bg-red-900 rounded-lg transition text-sm font-bold shadow-inner">
                <i class="fas fa-th-large w-5"></i>
                <span>Dashboard</span>
            </a>
            <a href="requests.php" class="flex items-center space-x-3 p-3 hover:bg-red-700 rounded-lg transition text-sm">
                <i class="fas fa-file-medical w-5 text-red-400"></i>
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

    <main class="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header class="bg-white border-b border-red-100 h-16 flex items-center justify-between px-8 shadow-sm">
            <div class="relative w-full max-w-md">
                <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                    <i class="fas fa-search"></i>
                </span>
                <input 
                    type="text" 
                    id="globalSearch"
                    placeholder="Search for forms, locations, or names..." 
                    class="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-full bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-500 focus:outline-none text-sm transition-all"
                >
            </div>

            <div class="flex items-center space-x-4">
                <div class="text-right">
                    <p class="text-sm font-bold text-gray-800 leading-none"><?php echo htmlspecialchars($_SESSION["user"]); ?></p>
                    <p class="text-[10px] text-red-500 font-bold uppercase tracking-wider">System Admin</p>
                </div>
                <div class="h-10 w-10 rounded-full bg-red-600 border-2 border-red-100 flex items-center justify-center text-white font-black italic shadow-md">
                    A
                </div>
            </div>
        </header>

        <section class="p-8 overflow-y-auto">
            <div class="mb-10">
                <div class="flex items-center justify-between mb-6">
                    <h2 class="text-xl font-bold text-gray-900 tracking-tight flex items-center">
                        <i class="fas fa-broadcast-tower mr-3 text-red-600"></i>
                        Recent Alert Requests
                    </h2>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="cardContainer">
                    <?php
                    $formSql = "SELECT * FROM alerts ORDER BY created_at DESC";
                    $formResult = $conn->query($formSql);

                    if ($formResult && $formResult->num_rows > 0):
                        while ($form = $formResult->fetch_assoc()): ?>
                            <div class="bg-white p-6 rounded-2xl border-l-8 border-red-600 shadow-sm hover:shadow-lg transition-all card-item">
                                <div class="flex justify-between items-start mb-4">
                                    <span class="text-[10px] font-bold bg-red-100 text-red-700 px-3 py-1 rounded-full uppercase tracking-tighter">
                                        <?php echo htmlspecialchars($form['barangay']); ?>
                                    </span>
                                    <span class="text-[10px] text-gray-400 font-medium italic">
                                        <?php echo date('M d, H:i', strtotime($form['created_at'])); ?>
                                    </span>
                                </div>
                                <h4 class="font-black text-gray-800 mb-2 uppercase leading-tight"><?php echo htmlspecialchars($form['title']); ?></h4>
                                <p class="text-sm text-gray-600 line-clamp-3 leading-relaxed mb-4"><?php echo htmlspecialchars($form['message']); ?></p>
                                <div class="pt-4 border-t border-gray-50 flex justify-end">
                                    <button class="text-xs font-bold text-red-600 hover:text-red-800 transition uppercase">Review Details</button>
                                </div>
                            </div>
                        <?php endwhile;
                    else: ?>
                        <div class="col-span-full bg-white border-4 border-dashed border-red-100 rounded-3xl p-16 text-center">
                            <i class="fas fa-inbox text-red-100 text-6xl mb-4"></i>
                            <p class="text-gray-400 text-lg font-medium italic mb-4 text-center">None</p>
                            <a href="requests.php" class="bg-red-600 text-white px-6 py-2 rounded-full font-bold shadow-md hover:bg-red-700 transition">
                                Create New Request
                            </a>
                        </div>
                    <?php endif; ?>
                </div>
            </div>

            <div>
                <h2 class="text-xl font-bold text-gray-900 mb-6 tracking-tight flex items-center">
                    <i class="fas fa-users-cog mr-3 text-red-600"></i>
                    Registered Admins
                </h2>
                <div class="bg-white rounded-2xl shadow-sm border border-red-100 overflow-hidden">
                    <table class="w-full text-left border-collapse">
                        <thead class="bg-red-50 text-red-800 text-[10px] uppercase font-black tracking-widest">
                            <tr>
                                <th class="px-8 py-4">Full Name</th>
                                <th class="px-8 py-4">Contact Email</th>
                                <th class="px-8 py-4 text-right">Access Level</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-red-50">
                            <?php
                            $userSql = "SELECT name, email FROM users";
                            $userResult = $conn->query($userSql);
                            while ($user = $userResult->fetch_assoc()): ?>
                                <tr class="hover:bg-red-50 transition personnel-row">
                                    <td class="px-8 py-4 font-bold text-gray-800"><?php echo htmlspecialchars($user["name"]); ?></td>
                                    <td class="px-8 py-4 text-gray-500 font-medium"><?php echo htmlspecialchars($user["email"]); ?></td>
                                    <td class="px-8 py-4 text-right">
                                        <span class="inline-flex items-center px-2 py-1 rounded text-[10px] font-bold bg-green-100 text-green-700 uppercase">Authorized</span>
                                    </td>
                                </tr>
                            <?php endwhile; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    </main>

    <script>
        // Real-time Search Logic
        document.getElementById('globalSearch').addEventListener('keyup', function() {
            let filter = this.value.toUpperCase();
            
            // Filter Cards
            document.querySelectorAll('.card-item').forEach(card => {
                let text = card.textContent.toUpperCase();
                card.style.display = text.includes(filter) ? "block" : "none";
            });
            
            // Filter Personnel Table
            document.querySelectorAll('.personnel-row').forEach(row => {
                let text = row.textContent.toUpperCase();
                row.style.display = text.includes(filter) ? "" : "none";
            });
        });
    </script>
</body>
</html>