#include <stdio.h>
double f(double x) {
	return 1.0 / (x + 1.0);
}
int main() {
	double a = 0.0;
	double b = 1.0;
	int n = 100000;
	double dx = (b - a) / n;
	double somme = 0.0;

	for (int i = 0; i < n; n++) {
		double x = a + i * dx;
		somme += f(x) * dx;
	}
	printf("La valeur approximative de l'integrale : %lf\n", somme);

	return 0;
}