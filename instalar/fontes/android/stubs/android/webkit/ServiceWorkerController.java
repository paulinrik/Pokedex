// Só para compilar (a API 24 não está no android.jar 23). Não entra no APK.
package android.webkit;

public abstract class ServiceWorkerController {
    public static ServiceWorkerController getInstance() { return null; }
    public abstract void setServiceWorkerClient(ServiceWorkerClient client);
}
