  { // growth histories: base regimes of the lattice map, 1-3 consecutive environments with random drift; chosen by eye from the survey sheet (tools/flake_sheet)
    struct Fam{float rho,beta,alpha,theta,kappa,mu,gamma;};
    static const Fam F[]={{.35f,1.4f,.001f,.015f,.05f,.015f,.01f},{.65f,1.75f,.2f,.026f,.0f,.015f,.00001f},{.58f,2.0f,.08f,.025f,.003f,.07f,.00005f},{.5f,1.4f,.1f,.005f,.001f,.04f,.0001f},{.4f,1.3f,.08f,.025f,.003f,.07f,.00005f},{.8f,2.6f,.006f,.005f,.05f,.015f,.0001f},{.38f,1.06f,.35f,.112f,.001f,.14f,.0006f},{.46f,1.75f,.4f,.02f,.0001f,.03f,.00005f}};
    std::vector<FlakeSpec> T;Rng r(2024);for(int i=0;i<48;i++){FlakeSpec s;s.name="t"+std::to_string(i);s.R=170;int n=1+(i>=8)*(1+r.i(3));float u=0;for(int k=0;k<n;k++){Fam f=F[i<8?i:r.i(8)];if(i>=8){f.rho=clampf(f.rho*r.f(.88f,1.15f),.3f,.85f);f.beta*=r.f(.92f,1.12f);f.theta*=r.f(.6f,1.6f);f.mu*=r.f(.7f,1.3f);}u=k==n-1?1.f:u+(1-u)*r.f(.15f,.55f);s.ph.push_back({u,f.rho,f.beta,f.alpha,f.theta,f.kappa,f.mu,f.gamma});}T.push_back(s);}
    // 0-5 rose windows, 6 floor inlay, 7 the crystal above her palm, 8-10 the tiers of the great chandelier, 11.. hanging crystals
    static const int pick[]={9,41,14,36,8,39, 37, 26, 30,21,13, 20,4,11,28,19,7,18,29,16,47,24,15,42,27,34,37,5,23,45,38,17,43,22,25,40,46,12,31,3,32,1,44};
    int k=0;for(int i:pick){FlakeSpec s=T[i];s.name="f"+std::to_string(k)+"_"+std::to_string(i);s.R=k<11?230:180;S.push_back(s);k++;}
  }
